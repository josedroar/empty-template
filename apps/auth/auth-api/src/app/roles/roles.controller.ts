import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request } from 'express';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtPayload } from '../auth/strategies/jwt-access.strategy';
import { PermissionsGuard, RequiresPermission } from 'core-auth';

@Controller('auth/roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @RequiresPermission('auth:roles:read')
  list(@Req() req: Request & { user: JwtPayload }) {
    return this.rolesService.listRoles(req.user.tenantId);
  }

  @Get('permissions')
  @RequiresPermission('auth:permissions:read')
  permissions() {
    return this.rolesService.listPermissions();
  }

  @Post()
  @RequiresPermission('auth:roles:write')
  create(@Req() req: Request & { user: JwtPayload }, @Body() dto: CreateRoleDto) {
    return this.rolesService.createRole(req.user.tenantId, dto);
  }

  @Put(':id')
  @RequiresPermission('auth:roles:write')
  update(
    @Req() req: Request & { user: JwtPayload },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateRoleDto,
  ) {
    return this.rolesService.updateRole(req.user.tenantId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequiresPermission('auth:roles:delete')
  remove(@Req() req: Request & { user: JwtPayload }, @Param('id', ParseUUIDPipe) id: string) {
    return this.rolesService.deleteRole(req.user.tenantId, id);
  }
}
