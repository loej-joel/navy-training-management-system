import { IsString, IsOptional, IsBoolean, MaxLength, IsEmail, Matches, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../common/enums/user-role.enum';

export class UpdatePersonnelDto {
  @ApiPropertyOptional({
    description: 'Navy Service Number (must be unique)',
    example: 'NN123456',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  navyServiceNumber?: string;

  @ApiPropertyOptional({
    description: 'Personnel ID (must be unique, 8 alphanumeric characters)',
    example: 'NP7X4K2M',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z0-9]{8}$/, {
    message: 'Personnel ID must be 8 uppercase alphanumeric characters',
  })
  personnelId?: string;

  @ApiPropertyOptional({
    description: 'Full name',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'john.doe@navy.mil.ng',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Rank',
    example: 'Lieutenant',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  rank?: string;

  @ApiPropertyOptional({
    description: 'Unit/Department',
    example: 'Naval Operations',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  unitDepartment?: string;

  @ApiPropertyOptional({
    description: 'Service category',
    example: 'Active Duty',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  serviceCategory?: string;

  @ApiPropertyOptional({
    description: 'User role (PERSONNEL, MODERATOR, SUPER_ADMIN)',
    example: 'MODERATOR',
    enum: UserRole,
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiPropertyOptional({
    description: 'Account active status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
