import { ApiProperty } from '@nestjs/swagger';
import { EnrollmentStatus } from '../../common/enums/enrollment-status.enum';

export class CoursePersonnelDto {
  @ApiProperty({
    description: 'Personnel user ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  personnelId: string;

  @ApiProperty({
    description: 'Navy Service Number',
    example: 'NN123456',
  })
  navyServiceNumber: string;

  @ApiProperty({
    description: 'Personnel ID',
    example: 'NP7X4K2M',
  })
  personnelIdCode: string;

  @ApiProperty({
    description: 'Full name',
    example: 'John Doe',
  })
  fullName: string;

  @ApiProperty({
    description: 'Rank',
    example: 'Petty Officer',
  })
  rank: string;

  @ApiProperty({
    description: 'Unit/Department',
    example: 'Naval Operations',
  })
  unitDepartment: string;

  @ApiProperty({
    description: 'Enrollment status',
    enum: EnrollmentStatus,
    example: EnrollmentStatus.IN_PROGRESS,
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
    description: 'Whether certificate has been uploaded',
    example: false,
  })
  certificateUploaded: boolean;
}
