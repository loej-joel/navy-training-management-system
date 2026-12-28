import { ApiProperty } from '@nestjs/swagger';

export class AdminDashboardDto {
  @ApiProperty({
    description: 'Total number of personnel',
    example: 150,
  })
  totalPersonnel: number;

  @ApiProperty({
    description: 'Total number of moderators',
    example: 12,
  })
  totalModerators: number;

  @ApiProperty({
    description: 'Total number of courses',
    example: 45,
  })
  totalCourses: number;

  @ApiProperty({
    description: 'Total number of active courses',
    example: 42,
  })
  activeCourses: number;

  @ApiProperty({
    description: 'Total completed course records',
    example: 320,
  })
  totalCompletedRecords: number;

  @ApiProperty({
    description: 'Total number of enrollments',
    example: 450,
  })
  totalEnrollments: number;

  @ApiProperty({
    description: 'Number of completed enrollments',
    example: 320,
  })
  completedEnrollments: number;

  @ApiProperty({
    description: 'Number of in-progress enrollments',
    example: 130,
  })
  inProgressEnrollments: number;

  @ApiProperty({
    description: 'Total certificates issued',
    example: 280,
  })
  totalCertificates: number;

  @ApiProperty({
    description: 'Recent system activities',
    type: 'array',
  })
  recentActivities: Array<{
    action: string;
    userName: string;
    timestamp: Date;
  }>;

  @ApiProperty({
    description: 'Recent system activities (alias)',
    type: 'array',
  })
  recentActivity: Array<{
    action: string;
    userName: string;
    timestamp: Date;
  }>;
}
