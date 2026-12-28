import { ApiProperty } from '@nestjs/swagger';
import { EnrollmentStatus } from '../../common/enums/enrollment-status.enum';

export class CourseCompletionDto {
  @ApiProperty({
    description: 'Serial number',
    example: 1,
  })
  serialNumber: number;

  @ApiProperty({
    description: 'Full name',
    example: 'John Doe',
  })
  fullName: string;

  @ApiProperty({
    description: 'Navy Service Number',
    example: 'NN123456',
  })
  navyServiceNumber: string;

  @ApiProperty({
    description: 'Completion status',
    enum: EnrollmentStatus,
    example: EnrollmentStatus.COMPLETED,
  })
  status: EnrollmentStatus;

  @ApiProperty({
    description: 'Completion date',
    example: '2024-02-20T14:45:00Z',
    nullable: true,
  })
  completedAt: Date | null;

  @ApiProperty({
    description: 'Certificate available',
    example: true,
  })
  certificateAvailable: boolean;
}
