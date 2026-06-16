import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inject } from '@nestjs/common';
import Redis from 'ioredis';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../database/entities/user.entity';
import { Role } from '../database/entities/role.entity';
import { Permission } from '../database/entities/permission.entity';
import { RolePermission } from '../database/entities/role-permission.entity';
import { LoginDto } from './dto/login.dto';
import { REDIS_CLIENT } from '../redis/redis.module';
import { JwtPayload } from './strategies/jwt-access.strategy';

// Roles whose access is managed by guard short-circuit, not by role_permissions rows
const PRIVILEGED_ROLES = ['SUPER_ADMIN', 'ADMIN_ESTABLECIMIENTO'];

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission) private readonly permRepo: Repository<Permission>,
    @InjectRepository(RolePermission) private readonly rpRepo: Repository<RolePermission>,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({
      where: { email: dto.email, active: true },
      relations: ['role'],
    });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const permissions = await this.resolvePermissions(user.role);
    await this.cachePermissions(user.roleId, permissions);

    const sessionId = uuidv4();
    const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      ...(user.schoolId ? { schoolId: user.schoolId } : {}),
      roleId: user.roleId,
      roleCode: user.role.code,
    };

    const access_token = this.signAccess(payload);
    const refresh_token = this.signRefresh({ ...payload, sessionId });

    const refreshHash = await bcrypt.hash(refresh_token, 10);
    const ttl = this.config.get<number>('jwt.refreshExpiresInSeconds') ?? 604800;
    const sessionKey = `session:${user.tenantId}:${user.id}:${sessionId}`;
    await this.redis.set(sessionKey, refreshHash, 'EX', ttl);

    return {
      access_token,
      refresh_token,
      user: {
        id: user.id,
        email: user.email,
        tenantId: user.tenantId,
        schoolId: user.schoolId,
        roleId: user.roleId,
        roleCode: user.role.code,
        roleName: user.role.name,
      },
    };
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload & { sessionId: string };
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.config.get<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const sessionKey = `session:${payload.tenantId}:${payload.sub}:${payload.sessionId}`;
    const stored = await this.redis.get(sessionKey);
    if (!stored) throw new UnauthorizedException('Session revoked or expired');

    const valid = await bcrypt.compare(refreshToken, stored);
    if (!valid) throw new ForbiddenException('Refresh token mismatch');

    // Rotate: delete old session, issue new tokens
    await this.redis.del(sessionKey);

    const newSessionId = uuidv4();
    const newPayload: Omit<JwtPayload, 'iat' | 'exp'> = {
      sub: payload.sub,
      email: payload.email,
      tenantId: payload.tenantId,
      ...(payload.schoolId ? { schoolId: payload.schoolId } : {}),
      roleId: payload.roleId,
      roleCode: payload.roleCode,
    };

    const access_token = this.signAccess(newPayload);
    const new_refresh_token = this.signRefresh({ ...newPayload, sessionId: newSessionId });

    const refreshHash = await bcrypt.hash(new_refresh_token, 10);
    const ttl = this.config.get<number>('jwt.refreshExpiresInSeconds') ?? 604800;
    await this.redis.set(
      `session:${payload.tenantId}:${payload.sub}:${newSessionId}`,
      refreshHash,
      'EX',
      ttl,
    );

    return { access_token, refresh_token: new_refresh_token };
  }

  async logout(userId: string, tenantId: string, sessionId?: string) {
    if (sessionId) {
      await this.redis.del(`session:${tenantId}:${userId}:${sessionId}`);
    } else {
      // Delete all sessions for this user
      const pattern = `session:${tenantId}:${userId}:*`;
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) await this.redis.del(...keys);
    }
  }

  async me(payload: JwtPayload) {
    const user = await this.userRepo.findOne({
      where: { id: payload.sub },
      relations: ['role'],
    });
    if (!user) throw new UnauthorizedException('User not found');

    const permissions = await this.getPermissionsFromCache(user.roleId)
      ?? await this.resolvePermissions(user.role);

    return {
      id: user.id,
      email: user.email,
      tenantId: user.tenantId,
      schoolId: user.schoolId,
      roleId: user.roleId,
      roleCode: user.role.code,
      roleName: user.role.name,
      permissions,
    };
  }

  async resolvePermissionsForRole(roleId: string): Promise<string[]> {
    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) return [];
    const perms = await this.resolvePermissions(role);
    await this.cachePermissions(roleId, perms);
    return perms;
  }

  private async resolvePermissions(role: Role): Promise<string[]> {
    if (PRIVILEGED_ROLES.includes(role.code)) return ['*'];

    const rps = await this.rpRepo.find({
      where: { roleId: role.id },
      relations: ['permission'],
    });
    return rps.map((rp) => rp.permission.key);
  }

  private async cachePermissions(roleId: string, permissions: string[]) {
    const ttl = this.config.get<number>('permissionsCacheTtlSeconds') ?? 120;
    await this.redis.set(`permissions:${roleId}`, JSON.stringify(permissions), 'EX', ttl);
  }

  private async getPermissionsFromCache(roleId: string): Promise<string[] | null> {
    const cached = await this.redis.get(`permissions:${roleId}`);
    return cached ? (JSON.parse(cached) as string[]) : null;
  }

  private signAccess(payload: object): string {
    return this.jwtService.sign(payload, {
      secret: this.config.get<string>('jwt.accessSecret'),
      expiresIn: this.config.get<string>('jwt.accessExpiresIn'),
    });
  }

  private signRefresh(payload: object): string {
    return this.jwtService.sign(payload, {
      secret: this.config.get<string>('jwt.refreshSecret'),
      expiresIn: this.config.get<string>('jwt.refreshExpiresIn'),
    });
  }
}
