import { ApiProperty } from '@nestjs/swagger';

export class PersonnelSearchResultDto {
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
}
