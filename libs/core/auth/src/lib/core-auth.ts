// NestJS authenticated user shape — populated by JwtAccessStrategy.validate()
// in each NestJS app that imports core-auth guards.
export interface AuthenticatedUser {
  sub: string;
  email: string;
  tenantId: string;
  schoolId?: string;
  roleId: string;
  roleCode: string;
  // Resolved from Redis cache or DB by the JWT strategy before the guard runs.
  // Privileged roles (SUPER_ADMIN, ADMIN_ESTABLECIMIENTO) receive ['*'].
  permissions: string[];
}
