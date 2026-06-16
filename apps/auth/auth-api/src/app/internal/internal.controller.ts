import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';

// Internal service-to-service endpoint — not exposed via public prefix.
// In production: restrict at network/gateway level; no JWT required.
@Controller('internal')
export class InternalController {
  constructor(private readonly authService: AuthService) {}

  @Get('permissions/:roleId')
  resolvePermissions(@Param('roleId', ParseUUIDPipe) roleId: string) {
    return this.authService.resolvePermissionsForRole(roleId);
  }
}
