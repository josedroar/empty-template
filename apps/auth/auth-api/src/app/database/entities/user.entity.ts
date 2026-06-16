import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { Role } from './role.entity';

@Entity({ schema: 'auth', name: 'users' })
@Unique(['email'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 255 })
  email!: string;

  @Column({ name: 'password_hash', length: 255 })
  passwordHash!: string;

  @Column({ default: true })
  active!: boolean;

  // Sostenedor (top-level tenant). Always present.
  @Column({ name: 'tenant_id', type: 'uuid' })
  @Index()
  tenantId!: string;

  // Specific school within the tenant. Null for cross-school roles
  // (SUPER_ADMIN, ADMIN_ESTABLECIMIENTO, ADMIN_RRHH, DIRECTOR_SOSTENEDOR, ADMIN_SYNC).
  @Column({ name: 'school_id', type: 'uuid', nullable: true })
  @Index()
  schoolId?: string;

  @Column({ name: 'role_id', type: 'uuid' })
  roleId!: string;

  @ManyToOne(() => Role, (r) => r.users, { eager: false })
  @JoinColumn({ name: 'role_id' })
  role!: Role;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
