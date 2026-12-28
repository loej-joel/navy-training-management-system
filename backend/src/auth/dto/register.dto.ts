import { IsString, IsNotEmpty, MinLength, MaxLength, IsEmail, IsOptional, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    description: 'Full name of the personnel',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  fullName: string;

  @ApiProperty({
    description: 'Navy Service Number (unique identifier)',
    example: 'NN123456',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  navyServiceNumber: string;

  @ApiProperty({
    description: 'Password (minimum 8 characters, must include uppercase, lowercase, number, and special character)',
    example: 'SecurePass123!',
    minLength: 8,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]/,
    {
      message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    },
  )
  password: string;

  @ApiProperty({
    description: 'Confirm password (must match password)',
    example: 'SecurePass123!',
  })
  @IsString()
  @IsNotEmpty()
  confirmPassword: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'john.doe@navy.mil.ng',
  })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    description: 'Military rank',
    example: 'Petty Officer',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  rank?: string;

  @ApiPropertyOptional({
    description: 'Unit or Department',
    example: 'Naval Operations',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  unitDepartment?: string;

  @ApiPropertyOptional({
    description: 'Service category',
    example: 'Active Duty',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  serviceCategory?: string;
}
