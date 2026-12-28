import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModeratorController, PersonnelSearchController } from './moderator.controller';
import { ModeratorService } from './moderator.service';
import { User } from '../entities/user.entity';
import { Course } from '../entities/course.entity';
import { CourseModerator } from '../entities/course-moderator.entity';
import { CourseEnrollment } from '../entities/course-enrollment.entity';
import { Document } from '../entities/document.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Course,
      CourseModerator,
      CourseEnrollment,
      Document,
    ]),
  ],
  controllers: [ModeratorController, PersonnelSearchController],
  providers: [ModeratorService],
  exports: [ModeratorService],
})
export class ModeratorModule {}
