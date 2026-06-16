import { IsString, IsArray, IsUUID, MinLength, MaxLength } from 'class-validator';

export class CreateRoleDto {
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  name!: string;

  @IsString()
  @MaxLength(500)
  description!: string;

  @IsArray()
  @IsUUID('4', { each: true })
  permissionIds!: string[];
}
