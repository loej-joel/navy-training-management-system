import { ApiProperty } from '@nestjs/swagger';
import { EnrollmentStatus } from '../../common/enums/enrollment-status.enum';

export class PersonnelCourseDto {
  @ApiProperty({
    description: 'Course ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  courseId: string;

  @ApiProperty({
    description: 'Course code',
    example: 'NAV-101',
  })
  courseCode: string;

  @ApiProperty({
    description: 'Course title',
    example: 'Basic Navigation',
  })
  courseTitle: string;

  @ApiProperty({
    description: 'Course description',
    example: 'Introduction to naval navigation principles',
  })
  courseDescription: string;

  @ApiProperty({
    description: 'Enrollment status',
    enum: EnrollmentStatus,
    example: EnrollmentStatus.COMPLETED,
  })
  status: EnrollmentStatus;

  @ApiProperty({
    description: 'Date enrolled',
    example: '2024-01-15T10:30:00Z',
  })
  enrolledAt: Date;

  @ApiProperty({
    description: 'Date completed (if completed)',
    example: '2024-02-20T14:45:00Z',
    nullable: true,
  })
  completedAt: Date | null;

  @ApiProperty({
    description: 'Whether certificate is available',
    example: true,
  })
  certificateAvailable: boolean;
}
