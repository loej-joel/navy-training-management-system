import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseInterceptors,
  UploadedFile,
  Res,
  HttpCode,
  HttpStatus,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { UploadDocumentDto } from './dto/upload-document.dto';

@ApiTags('Documents')
@ApiBearerAuth('JWT-auth')
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @Roles(UserRole.MODERATOR, UserRole.SUPER_ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload certificate or document',
    description: 'Upload a certificate or supporting document for a personnel (Moderators: assigned courses only)',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'personnelId', 'courseId', 'documentType'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'File to upload (PDF, JPEG, PNG, DOC, DOCX)',
        },
        personnelId: {
          type: 'string',
          format: 'uuid',
          description: 'Personnel user ID',
          example: '123e4567-e89b-12d3-a456-426614174000',
        },
        courseId: {
          type: 'string',
          format: 'uuid',
          description: 'Course ID',
          example: '123e4567-e89b-12d3-a456-426614174000',
        },
        documentType: {
          type: 'string',
          enum: ['CERTIFICATE', 'SUPPORTING_DOCUMENT'],
          description: 'Type of document',
          example: 'CERTIFICATE',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Document uploaded successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid file or missing fields',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - not assigned to course (moderators only)',
  })
  @ApiResponse({
    status: 404,
    description: 'Personnel or course not found',
  })
  async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: UploadDocumentDto,
    @CurrentUser('userId') userId: string,
    @CurrentUser('role') userRole: string,
  ) {
    const document = await this.documentsService.uploadDocument(
      file,
      uploadDto,
      userId,
      userRole,
    );

    return {
      message: 'Document uploaded successfully',
      document: {
        id: document.id,
        filename: document.filename,
        fileSize: document.fileSize,
        documentType: document.documentType,
        uploadedAt: document.uploadedAt,
      },
    };
  }

  @Get(':documentId/download')
  @ApiOperation({
    summary: 'Download certificate or document',
    description: 'Download a document (Personnel: own documents only, Moderators: assigned courses, Admin: all)',
  })
  @ApiParam({
    name: 'documentId',
    description: 'Document ID (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Document downloaded successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - no permission to access this document',
  })
  @ApiResponse({
    status: 404,
    description: 'Document not found',
  })
  async downloadDocument(
    @Param('documentId') documentId: string,
    @CurrentUser('userId') userId: string,
    @CurrentUser('role') userRole: string,
    @Res() res: Response,
  ) {
    const { filePath, filename, mimeType } =
      await this.documentsService.downloadDocument(documentId, userId, userRole);

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.sendFile(filePath);
  }

  @Delete(':documentId')
  @Roles(UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete document',
    description: 'Delete a document (Super Admin only)',
  })
  @ApiParam({
    name: 'documentId',
    description: 'Document ID (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Document deleted successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires SUPER_ADMIN role',
  })
  @ApiResponse({
    status: 404,
    description: 'Document not found',
  })
  async deleteDocument(
    @Param('documentId') documentId: string,
    @CurrentUser('userId') userId: string,
    @CurrentUser('role') userRole: string,
  ) {
    await this.documentsService.deleteDocument(documentId, userId, userRole);
    return { message: 'Document deleted successfully' };
  }
}
