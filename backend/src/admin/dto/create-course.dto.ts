import { IsString, IsNotEmpty, IsOptional, MaxLength, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CourseStatus } from '../../common/enums/course-status.enum';

export class CreateCourseDto {
  @ApiProperty({
    description: 'Unique course code',
    example: 'NAV-101',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  courseCode: string;

  @ApiProperty({
    description: 'Course title',
    example: 'Basic Navigation',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    description: 'Course description',
    example: 'Introduction to naval navigation principles and techniques',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Course duration',
    example: '6 weeks',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  duration?: string;

  @ApiPropertyOptional({
    description: 'Course status',
    enum: CourseStatus,
    default: CourseStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;
}
