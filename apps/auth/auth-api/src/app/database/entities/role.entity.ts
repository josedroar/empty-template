import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { RolePermission } from './role-permission.entity';
import { User } from './user.entity';

@Entity({ schema: 'auth', name: 'roles' })
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Machine-readable code: SUPER_ADMIN, DOCENTE, etc.
  @Column({ length: 80 })
  code!: string;

  @Column({ length: 120 })
  name!: string;

  @Column({ length: 500, nullable: true })
  description?: string;

  // null = system role (not scoped to a tenant)
  @Column({ name: 'tenant_id', type: 'uuid', nullable: true })
  @Index()
  tenantId?: string;

  // System roles are seeded and cannot be deleted by tenants
  @Column({ name: 'is_system', default: false })
  isSystem!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => RolePermission, (rp) => rp.role)
  rolePermissions!: RolePermission[];

  @OneToMany(() => User, (u) => u.role)
  users!: User[];
}
