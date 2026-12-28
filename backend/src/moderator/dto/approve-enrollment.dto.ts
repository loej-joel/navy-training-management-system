import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class ApproveEnrollmentDto {
  @ApiProperty({
    description: 'Approval action',
    enum: ['approve', 'reject'],
    example: 'approve',
  })
  @IsEnum(['approve', 'reject'])
  action: 'approve' | 'reject';

  @ApiProperty({
    description: 'Optional reason for rejection',
    example: 'Prerequisites not met',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;
}
