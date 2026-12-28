import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User } from '../entities/user.entity';
import { Course } from '../entities/course.entity';
import { CourseModerator } from '../entities/course-moderator.entity';
import { CourseEnrollment } from '../entities/course-enrollment.entity';
import { Document } from '../entities/document.entity';
import { AuditLog } from '../entities/audit-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Course,
      CourseModerator,
      CourseEnrollment,
      Document,
      AuditLog,
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
