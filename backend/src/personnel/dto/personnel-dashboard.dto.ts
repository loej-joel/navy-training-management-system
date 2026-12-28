import { ApiProperty } from '@nestjs/swagger';

export class PersonnelDashboardDto {
  @ApiProperty({
    description: 'Total number of enrolled courses',
    example: 50,
  })
  totalCourses: number;

  @ApiProperty({
    description: 'Number of courses in progress',
    example: 15,
  })
  coursesInProgress: number;

  @ApiProperty({
    description: 'Number of courses completed',
    example: 15,
  })
  coursesCompleted: number;

  @ApiProperty({
    description: 'Number of certificates available',
    example: 12,
  })
  totalCertificates: number;

  @ApiProperty({
    description: 'Completion percentage',
    example: 30.0,
  })
  completionPercentage: number;

  @ApiProperty({
    description: 'Recent enrolled courses',
    type: 'array',
  })
  recentCourses?: Array<{
    id: string;
    courseCode: string;
    title: string;
    status: string;
    enrolledAt: Date;
  }>;

  @ApiProperty({
    description: 'Personnel information',
  })
  personnel: {
    navyServiceNumber: string;
    personnelId: string;
    fullName: string;
    rank: string;
    unitDepartment: string;
  };
}
