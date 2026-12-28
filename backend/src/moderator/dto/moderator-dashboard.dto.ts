import { ApiProperty } from '@nestjs/swagger';

export class ModeratorDashboardDto {
  @ApiProperty({
    description: 'Number of assigned courses',
    example: 5,
  })
  assignedCourses: number;

  @ApiProperty({
    description: 'Total personnel in assigned courses',
    example: 45,
  })
  totalPersonnel: number;

  @ApiProperty({
    description: 'Number of completed trainees',
    example: 30,
  })
  completedTrainees: number;

  @ApiProperty({
    description: 'Number of pending certificate uploads',
    example: 10,
  })
  pendingCertificates: number;

  @ApiProperty({
    description: 'List of assigned courses',
    type: 'array',
  })
  courses?: Array<{
    id: string;
    courseId: string;
    courseCode: string;
    title: string;
    courseTitle: string;
    description: string;
    status: string;
    enrollmentCount: number;
    enrolledCount: number;
    completedCount: number;
  }>;

  @ApiProperty({
    description: 'Moderator information',
  })
  moderator: {
    navyServiceNumber: string;
    personnelId: string;
    fullName: string;
    rank: string;
  };
}
