import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';
import { Document } from '../entities/document.entity';
import { User } from '../entities/user.entity';
import { Course } from '../entities/course.entity';
import { CourseModerator } from '../entities/course-moderator.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { AuditAction } from '../common/enums/audit-action.enum';
import { DocumentType } from '../common/enums/document-type.enum';
import { UploadDocumentDto } from './dto/upload-document.dto';

const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const access = promisify(fs.access);

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  private readonly uploadDir: string;
  private readonly maxFileSize: number;

  constructor(
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(CourseModerator)
    private courseModeratorRepository: Repository<CourseModerator>,
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
    private configService: ConfigService,
  ) {
    this.uploadDir = this.configService.get<string>('UPLOAD_DESTINATION', './uploads');
    this.maxFileSize = this.configService.get<number>('MAX_FILE_SIZE', 10485760); // 10MB default

    // Ensure upload directory exists
    this.ensureUploadDirectory();
  }

  private async ensureUploadDirectory(): Promise<void> {
    try {
      await access(this.uploadDir);
    } catch {
      await mkdir(this.uploadDir, { recursive: true });
      this.logger.log(`Created upload directory: ${this.uploadDir}`);
    }
  }

  async uploadDocument(
    file: Express.Multer.File,
    uploadDto: UploadDocumentDto,
    uploaderId: string,
    uploaderRole: string,
  ): Promise<Document> {
    // Validate file exists
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Validate file size
    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.maxFileSize / 1024 / 1024}MB`,
      );
    }

    // Validate file type (allow PDF, images, common document formats)
    const allowedMimeTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Allowed types: PDF, JPEG, PNG, DOC, DOCX',
      );
    }

    // Verify personnel exists
    const personnel = await this.userRepository.findOne({
      where: { id: uploadDto.personnelId, role: UserRole.PERSONNEL },
    });

    if (!personnel) {
      throw new NotFoundException('Personnel not found');
    }

    // Verify course exists
    const course = await this.courseRepository.findOne({
      where: { id: uploadDto.courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // If uploader is a moderator, verify they are assigned to this course
    if (uploaderRole === UserRole.MODERATOR) {
      const isAssigned = await this.courseModeratorRepository.count({
        where: {
          moderatorId: uploaderId,
          courseId: uploadDto.courseId,
        },
      });

      if (isAssigned === 0) {
        throw new ForbiddenException('You are not assigned to this course');
      }
    }

    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedOriginalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${timestamp}-${sanitizedOriginalName}`;
    const filePath = path.join(this.uploadDir, filename);

    // Save file to disk
    try {
      await fs.promises.writeFile(filePath, file.buffer);
    } catch (error) {
      this.logger.error(`Failed to save file: ${error.message}`);
      throw new BadRequestException('Failed to save file');
    }

    // Create document record
    const document = this.documentRepository.create({
      personnelId: uploadDto.personnelId,
      courseId: uploadDto.courseId,
      documentType: uploadDto.documentType,
      filename: file.originalname,
      filePath: filename, // Store relative path
      fileSize: file.size,
      mimeType: file.mimetype,
      uploadedBy: uploaderId,
    });

    await this.documentRepository.save(document);

    // Log the upload
    await this.createAuditLog(
      uploaderId,
      AuditAction.DOCUMENT_UPLOADED,
      'DOCUMENT',
      document.id,
      {
        personnelId: uploadDto.personnelId,
        personnelName: personnel.fullName,
        courseId: uploadDto.courseId,
        courseTitle: course.title,
        documentType: uploadDto.documentType,
        filename: file.originalname,
      },
    );

    this.logger.log(
      `Document uploaded: ${file.originalname} for ${personnel.fullName} in ${course.title}`,
    );

    return document;
  }

  async downloadDocument(documentId: string, userId: string, userRole: string): Promise<{
    filePath: string;
    filename: string;
    mimeType: string;
  }> {
    // Get document
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
      relations: ['personnel', 'course'],
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    // Authorization check
    const canAccess = await this.canAccessDocument(document, userId, userRole);

    if (!canAccess) {
      throw new ForbiddenException('You do not have permission to access this document');
    }

    // Check if file exists
    const fullPath = path.join(this.uploadDir, document.filePath);

    try {
      await access(fullPath);
    } catch {
      this.logger.error(`File not found: ${fullPath}`);
      throw new NotFoundException('File not found on server');
    }

    // Log the download
    await this.createAuditLog(userId, AuditAction.DOCUMENT_DOWNLOADED, 'DOCUMENT', documentId, {
      filename: document.filename,
    });

    return {
      filePath: fullPath,
      filename: document.filename,
      mimeType: document.mimeType,
    };
  }

  async deleteDocument(documentId: string, userId: string, userRole: string): Promise<void> {
    // Only Super Admin can delete documents
    if (userRole !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only Super Admin can delete documents');
    }

    const document = await this.documentRepository.findOne({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    // Delete file from disk
    const fullPath = path.join(this.uploadDir, document.filePath);

    try {
      await unlink(fullPath);
      this.logger.log(`Deleted file: ${fullPath}`);
    } catch (error) {
      this.logger.warn(`Failed to delete file: ${error.message}`);
      // Continue with database deletion even if file deletion fails
    }

    // Delete database record
    await this.documentRepository.remove(document);

    // Log the deletion
    await this.createAuditLog(userId, AuditAction.DOCUMENT_DELETED, 'DOCUMENT', documentId, {
      filename: document.filename,
    });

    this.logger.log(`Document deleted: ${document.filename}`);
  }

  private async canAccessDocument(
    document: Document,
    userId: string,
    userRole: string,
  ): Promise<boolean> {
    // Super Admin can access all documents
    if (userRole === UserRole.SUPER_ADMIN) {
      return true;
    }

    // Personnel can access their own documents
    if (userRole === UserRole.PERSONNEL && document.personnelId === userId) {
      return true;
    }

    // Moderators can access documents for courses they are assigned to
    if (userRole === UserRole.MODERATOR) {
      const isAssigned = await this.courseModeratorRepository.count({
        where: {
          moderatorId: userId,
          courseId: document.courseId,
        },
      });

      return isAssigned > 0;
    }

    return false;
  }

  private async createAuditLog(
    userId: string,
    action: AuditAction,
    resourceType: string,
    resourceId: string,
    details?: Record<string, any>,
  ): Promise<void> {
    const log = this.auditLogRepository.create({
      userId,
      action,
      resourceType,
      resourceId,
      details,
    });

    await this.auditLogRepository.save(log);
  }
}
