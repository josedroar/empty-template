import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY } from '../decorators/requires-permission.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string | undefined>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true;

    const { user } = context.switchToHttp().getRequest<{
      user?: { roleCode: string; permissions?: string[] };
    }>();
    if (!user) return false;

    // Short-circuit: privileged roles bypass granular permission checks
    if (user.roleCode === 'SUPER_ADMIN') return true;
    // ADMIN_ESTABLECIMIENTO: tenant scope is enforced at the service layer via req.user.tenantId
    if (user.roleCode === 'ADMIN_ESTABLECIMIENTO') return true;

    return user.permissions?.includes(required) ?? false;
  }
}
