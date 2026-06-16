import { IsUUID, IsOptional, IsBoolean } from 'class-validator';

export class UpdateUserDto {
  @IsUUID()
  @IsOptional()
  roleId?: string;

  @IsUUID()
  @IsOptional()
  schoolId?: string;

  @IsBoolean()
  @IsOptional()
  active?: boolean;
}
