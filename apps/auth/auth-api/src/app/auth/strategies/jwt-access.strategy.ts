import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { AuthService } from '../auth.service';

export interface JwtPayload {
  sub: string;
  email: string;
  tenantId: string;
  schoolId?: string;
  roleId: string;
  roleCode: string;
}

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(
    config: ConfigService,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('jwt.accessSecret'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.userRepo.findOne({ where: { id: payload.sub, active: true } });
    if (!user) throw new UnauthorizedException('User not found or inactive');

    // Resolve permissions from Redis cache (or DB fallback) and attach to req.user
    // so PermissionsGuard can read them without an extra async call.
    const permissions = await this.authService.resolvePermissionsForRole(payload.roleId);
    return { ...payload, permissions };
  }
}
