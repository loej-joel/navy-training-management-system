import { ApiProperty } from '@nestjs/swagger';
import { DocumentType } from '../../common/enums/document-type.enum';

export class PersonnelCertificateDto {
  @ApiProperty({
    description: 'Document ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  documentId: string;

  @ApiProperty({
    description: 'Course name',
    example: 'Basic Navigation',
  })
  courseName: string;

  @ApiProperty({
    description: 'Certificate title',
    example: 'Certificate of Completion - Basic Navigation',
  })
  certificateTitle: string;

  @ApiProperty({
    description: 'Document type',
    enum: DocumentType,
    example: DocumentType.CERTIFICATE,
  })
  documentType: DocumentType;

  @ApiProperty({
    description: 'Upload date',
    example: '2024-02-20T14:45:00Z',
  })
  uploadDate: Date;

  @ApiProperty({
    description: 'Original filename',
    example: 'certificate_basic_navigation.pdf',
  })
  filename: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 524288,
  })
  fileSize: number;

  @ApiProperty({
    description: 'MIME type',
    example: 'application/pdf',
  })
  mimeType: string;
}
