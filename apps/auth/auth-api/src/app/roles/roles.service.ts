import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import { Role } from '../database/entities/role.entity';
import { Permission } from '../database/entities/permission.entity';
import { RolePermission } from '../database/entities/role-permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { REDIS_CLIENT } from '../redis/redis.module';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission) private readonly permRepo: Repository<Permission>,
    @InjectRepository(RolePermission) private readonly rpRepo: Repository<RolePermission>,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly config: ConfigService,
  ) {}

  async listRoles(tenantId: string) {
    return this.roleRepo.find({
      where: [{ isSystem: true }, { tenantId }],
      order: { isSystem: 'DESC', name: 'ASC' },
    });
  }

  async listPermissions() {
    return this.permRepo.find({ order: { key: 'ASC' } });
  }

  async createRole(tenantId: string, dto: CreateRoleDto) {
    const permissions = await this.permRepo.findBy({ id: In(dto.permissionIds) });
    if (permissions.length !== dto.permissionIds.length) {
      throw new BadRequestException('One or more permission IDs not found in catalog');
    }

    const role = await this.roleRepo.save(
      this.roleRepo.create({
        code: `CUSTOM_${uuidv4().replace(/-/g, '').slice(0, 8).toUpperCase()}`,
        name: dto.name,
        description: dto.description,
        tenantId,
        isSystem: false,
      }),
    );

    for (const perm of permissions) {
      await this.rpRepo.save(this.rpRepo.create({ roleId: role.id, permissionId: perm.id }));
    }

    return role;
  }

  async updateRole(tenantId: string, roleId: string, dto: CreateRoleDto) {
    const role = await this.roleRepo.findOne({ where: { id: roleId, tenantId } });
    if (!role) throw new NotFoundException('Role not found in your tenant');
    if (role.isSystem) throw new ForbiddenException('Cannot modify system roles');

    const permissions = await this.permRepo.findBy({ id: In(dto.permissionIds) });
    if (permissions.length !== dto.permissionIds.length) {
      throw new BadRequestException('One or more permission IDs not found in catalog');
    }

    await this.roleRepo.update(roleId, { name: dto.name, description: dto.description });
    await this.rpRepo.delete({ roleId });
    for (const perm of permissions) {
      await this.rpRepo.save(this.rpRepo.create({ roleId, permissionId: perm.id }));
    }

    await this.invalidatePermissionsCache(roleId);
    return this.roleRepo.findOne({ where: { id: roleId } });
  }

  async deleteRole(tenantId: string, roleId: string) {
    const role = await this.roleRepo.findOne({ where: { id: roleId, tenantId } });
    if (!role) throw new NotFoundException('Role not found in your tenant');
    if (role.isSystem) throw new ForbiddenException('Cannot delete system roles');

    await this.rpRepo.delete({ roleId });
    await this.roleRepo.delete(roleId);
    await this.invalidatePermissionsCache(roleId);
  }

  private async invalidatePermissionsCache(roleId: string) {
    await this.redis.del(`permissions:${roleId}`);
  }
}
