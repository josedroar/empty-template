import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import Redis from 'ioredis';
import { User } from '../database/entities/user.entity';
import { Role } from '../database/entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { REDIS_CLIENT } from '../redis/redis.module';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async list(tenantId: string) {
    const users = await this.userRepo.find({
      where: { tenantId },
      relations: ['role'],
      order: { createdAt: 'DESC' },
    });
    return users.map((u) => this.toPublic(u));
  }

  async create(tenantId: string, dto: CreateUserDto) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');

    await this.assertRoleBelongsToTenant(dto.roleId, tenantId);

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const saved = await this.userRepo.save(
      this.userRepo.create({
        email: dto.email,
        passwordHash,
        tenantId,
        roleId: dto.roleId,
        schoolId: dto.schoolId,
        active: true,
      }),
    );

    const withRole = await this.userRepo.findOneOrFail({ where: { id: saved.id }, relations: ['role'] });
    return this.toPublic(withRole);
  }

  async update(tenantId: string, userId: string, dto: UpdateUserDto) {
    const user = await this.userRepo.findOne({ where: { id: userId, tenantId } });
    if (!user) throw new NotFoundException('User not found in your tenant');

    if (dto.roleId) {
      await this.assertRoleBelongsToTenant(dto.roleId, tenantId);
    }

    const patch: Partial<User> = {};
    if (dto.roleId !== undefined) patch.roleId = dto.roleId;
    if (dto.schoolId !== undefined) patch.schoolId = dto.schoolId;
    if (dto.active !== undefined) patch.active = dto.active;

    if (Object.keys(patch).length > 0) {
      await this.userRepo.update(userId, patch);
    }

    // Revoke all Redis sessions immediately when a user is deactivated,
    // so their refresh token can't be used to issue new access tokens.
    if (patch.active === false) {
      await this.revokeAllSessions(tenantId, userId);
    }

    const updated = await this.userRepo.findOneOrFail({ where: { id: userId }, relations: ['role'] });
    return this.toPublic(updated);
  }

  async remove(tenantId: string, userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId, tenantId } });
    if (!user) throw new NotFoundException('User not found in your tenant');
    await this.userRepo.update(userId, { active: false });
    await this.revokeAllSessions(tenantId, userId);
  }

  private async revokeAllSessions(tenantId: string, userId: string) {
    const keys = await this.redis.keys(`session:${tenantId}:${userId}:*`);
    if (keys.length > 0) await this.redis.del(...keys);
  }

  // A role is valid for assignment if it is a system role OR belongs to the same tenant.
  private async assertRoleBelongsToTenant(roleId: string, tenantId: string) {
    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) throw new BadRequestException('Role not found');
    if (!role.isSystem && role.tenantId !== tenantId) {
      throw new BadRequestException('Role does not belong to this tenant');
    }
  }

  private toPublic(user: User) {
    return {
      id: user.id,
      email: user.email,
      tenantId: user.tenantId,
      schoolId: user.schoolId ?? null,
      roleId: user.roleId,
      role: user.role
        ? { id: user.role.id, code: user.role.code, name: user.role.name }
        : undefined,
      active: user.active,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
