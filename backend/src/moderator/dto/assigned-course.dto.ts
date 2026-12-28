import { ApiProperty } from '@nestjs/swagger';
import { CourseStatus } from '../../common/enums/course-status.enum';

export class AssignedCourseDto {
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
    description: 'Course status',
    enum: CourseStatus,
    example: CourseStatus.ACTIVE,
  })
  status: CourseStatus;

  @ApiProperty({
    description: 'Number of enrolled personnel',
    example: 25,
  })
  enrolledCount: number;

  @ApiProperty({
    description: 'Number of completed personnel',
    example: 15,
  })
  completedCount: number;

  @ApiProperty({
    description: 'Date assigned as moderator',
    example: '2024-01-15T10:30:00Z',
  })
  assignedAt: Date;
}
