import { IsEmail, IsString, IsUUID, IsOptional, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsUUID()
  roleId!: string;

  @IsUUID()
  @IsOptional()
  schoolId?: string;
}
