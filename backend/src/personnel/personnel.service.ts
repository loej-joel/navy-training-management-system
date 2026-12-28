import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Course } from '../entities/course.entity';
import { CourseEnrollment } from '../entities/course-enrollment.entity';
import { Document } from '../entities/document.entity';
import { EnrollmentStatus } from '../common/enums/enrollment-status.enum';
import { CourseStatus } from '../common/enums/course-status.enum';
import { DocumentType } from '../common/enums/document-type.enum';
import { PersonnelDashboardDto } from './dto/personnel-dashboard.dto';
import { PersonnelCourseDto } from './dto/personnel-course.dto';
import { PersonnelCertificateDto } from './dto/personnel-certificate.dto';

@Injectable()
export class PersonnelService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(CourseEnrollment)
    private enrollmentRepository: Repository<CourseEnrollment>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
  ) {}

  async getDashboard(userId: string): Promise<PersonnelDashboardDto> {
    // Get user details
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Get total enrolled courses
    const totalCourses = await this.enrollmentRepository.count({
      where: { personnelId: userId },
    });

    // Get courses in progress
    const coursesInProgress = await this.enrollmentRepository.count({
      where: {
        personnelId: userId,
        status: EnrollmentStatus.IN_PROGRESS,
      },
    });

    // Get completed courses count
    const coursesCompleted = await this.enrollmentRepository.count({
      where: {
        personnelId: userId,
        status: EnrollmentStatus.COMPLETED,
      },
    });

    // Get total certificates
    const totalCertificates = await this.documentRepository.count({
      where: {
        personnelId: userId,
        documentType: DocumentType.CERTIFICATE,
      },
    });

    // Calculate completion percentage
    const completionPercentage =
      totalCourses > 0
        ? Math.round((coursesCompleted / totalCourses) * 100 * 10) / 10
        : 0;

    // Get recent enrolled courses (limit to 5)
    const recentEnrollments = await this.enrollmentRepository.find({
      where: { personnelId: userId },
      relations: ['course'],
      order: { enrolledAt: 'DESC' },
      take: 5,
    });

    const recentCourses = recentEnrollments.map((enrollment) => ({
      id: enrollment.course.id,
      courseCode: enrollment.course.courseCode,
      title: enrollment.course.title,
      status: enrollment.status,
      enrolledAt: enrollment.enrolledAt,
    }));

    return {
      totalCourses,
      coursesInProgress,
      coursesCompleted,
      totalCertificates,
      completionPercentage,
      recentCourses,
      personnel: {
        navyServiceNumber: user.navyServiceNumber,
        personnelId: user.personnelId,
        fullName: user.fullName,
        rank: user.rank || 'N/A',
        unitDepartment: user.unitDepartment || 'N/A',
      },
    };
  }

  async getMyCourses(userId: string): Promise<PersonnelCourseDto[]> {
    // Get all enrollments for the user with course details
    const enrollments = await this.enrollmentRepository.find({
      where: { personnelId: userId },
      relations: ['course'],
      order: { enrolledAt: 'DESC' },
    });

    // Map enrollments to DTOs
    const courses = await Promise.all(
      enrollments.map(async (enrollment) => {
        // Check if certificate exists for this enrollment
        const certificateExists = await this.documentRepository.count({
          where: {
            personnelId: userId,
            courseId: enrollment.courseId,
            documentType: DocumentType.CERTIFICATE,
          },
        });

        return {
          courseId: enrollment.course.id,
          courseCode: enrollment.course.courseCode,
          courseTitle: enrollment.course.title,
          courseDescription: enrollment.course.description || '',
          status: enrollment.status,
          enrolledAt: enrollment.enrolledAt,
          completedAt: enrollment.completedAt,
          certificateAvailable: certificateExists > 0,
        };
      }),
    );

    return courses;
  }

  async getMyCertificates(userId: string): Promise<PersonnelCertificateDto[]> {
    // Get all certificates for the user
    const documents = await this.documentRepository.find({
      where: {
        personnelId: userId,
        documentType: DocumentType.CERTIFICATE,
      },
      relations: ['course'],
      order: { uploadedAt: 'DESC' },
    });

    // Map documents to DTOs
    return documents.map((doc) => ({
      documentId: doc.id,
      courseName: doc.course.title,
      certificateTitle: `Certificate of Completion - ${doc.course.title}`,
      documentType: doc.documentType,
      uploadDate: doc.uploadedAt,
      filename: doc.filename,
      fileSize: Number(doc.fileSize),
      mimeType: doc.mimeType,
    }));
  }

  async getMyProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: [
        'id',
        'navyServiceNumber',
        'personnelId',
        'fullName',
        'email',
        'rank',
        'unitDepartment',
        'serviceCategory',
        'role',
        'isActive',
        'createdAt',
        'lastLoginAt',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getAvailableCourses(userId: string) {
    // Get all active courses
    const courses = await this.courseRepository.find({
      where: { status: CourseStatus.ACTIVE },
      order: { createdAt: 'DESC' },
    });

    // For each course, check if user is enrolled
    const coursesWithEnrollmentStatus = await Promise.all(
      courses.map(async (course) => {
        const enrollment = await this.enrollmentRepository.findOne({
          where: {
            courseId: course.id,
            personnelId: userId,
          },
        });

        return {
          id: course.id,
          courseCode: course.courseCode,
          title: course.title,
          description: course.description,
          duration: course.duration,
          status: course.status,
          createdAt: course.createdAt,
          isEnrolled: !!enrollment,
          enrollmentStatus: enrollment?.status || null,
        };
      }),
    );

    return coursesWithEnrollmentStatus;
  }

  async enrollInCourse(userId: string, courseId: string): Promise<void> {
    // Check if course exists and is active
    const course = await this.courseRepository.findOne({
      where: { id: courseId, status: CourseStatus.ACTIVE },
    });

    if (!course) {
      throw new NotFoundException('Course not found or not active');
    }

    // Check if already enrolled
    const existingEnrollment = await this.enrollmentRepository.findOne({
      where: {
        personnelId: userId,
        courseId,
      },
    });

    if (existingEnrollment) {
      throw new ConflictException('You are already enrolled in this course');
    }

    // Create enrollment with PENDING status (requires moderator approval)
    const enrollment = this.enrollmentRepository.create({
      personnelId: userId,
      courseId,
      status: EnrollmentStatus.PENDING,
      enrolledAt: new Date(),
    });

    await this.enrollmentRepository.save(enrollment);
  }
}
