import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User } from '../entities/user.entity';
import { Course } from '../entities/course.entity';
import { CourseModerator } from '../entities/course-moderator.entity';
import { CourseEnrollment } from '../entities/course-enrollment.entity';
import { Document } from '../entities/document.entity';
import { EnrollmentStatus } from '../common/enums/enrollment-status.enum';
import { DocumentType } from '../common/enums/document-type.enum';
import { UserRole } from '../common/enums/user-role.enum';
import { ModeratorDashboardDto } from './dto/moderator-dashboard.dto';
import { AssignedCourseDto } from './dto/assigned-course.dto';
import { CoursePersonnelDto } from './dto/course-personnel.dto';
import { PersonnelSearchResultDto } from './dto/personnel-search.dto';

@Injectable()
export class ModeratorService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(CourseModerator)
    private courseModeratorRepository: Repository<CourseModerator>,
    @InjectRepository(CourseEnrollment)
    private enrollmentRepository: Repository<CourseEnrollment>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
  ) {}

  async getDashboard(userId: string): Promise<ModeratorDashboardDto> {
    // Get moderator details
    const moderator = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!moderator) {
      throw new NotFoundException('Moderator not found');
    }

    // Get assigned courses count
    const assignedCourses = await this.courseModeratorRepository.count({
      where: { moderatorId: userId },
    });

    // Get all assigned course IDs
    const assignments = await this.courseModeratorRepository.find({
      where: { moderatorId: userId },
      select: ['courseId'],
    });

    const assignedCourseIds = assignments.map((a) => a.courseId);

    let totalPersonnel = 0;
    let completedTrainees = 0;
    let pendingCertificates = 0;

    if (assignedCourseIds.length > 0) {
      // Count total personnel in assigned courses
      totalPersonnel = await this.enrollmentRepository
        .createQueryBuilder('enrollment')
        .where('enrollment.courseId IN (:...courseIds)', { courseIds: assignedCourseIds })
        .getCount();

      // Count completed trainees
      completedTrainees = await this.enrollmentRepository
        .createQueryBuilder('enrollment')
        .where('enrollment.courseId IN (:...courseIds)', { courseIds: assignedCourseIds })
        .andWhere('enrollment.status = :status', { status: EnrollmentStatus.COMPLETED })
        .getCount();

      // Count pending certificates (completed but no certificate uploaded)
      const completedEnrollments = await this.enrollmentRepository
        .createQueryBuilder('enrollment')
        .where('enrollment.courseId IN (:...courseIds)', { courseIds: assignedCourseIds })
        .andWhere('enrollment.status = :status', { status: EnrollmentStatus.COMPLETED })
        .getMany();

      for (const enrollment of completedEnrollments) {
        const certificateExists = await this.documentRepository.count({
          where: {
            personnelId: enrollment.personnelId,
            courseId: enrollment.courseId,
            documentType: DocumentType.CERTIFICATE,
          },
        });

        if (certificateExists === 0) {
          pendingCertificates++;
        }
      }
    }

    // Get assigned courses list (limit to 5 for dashboard)
    const coursesAssignments = await this.courseModeratorRepository.find({
      where: { moderatorId: userId },
      relations: ['course'],
      take: 5,
      order: { assignedAt: 'DESC' },
    });

    const courses = await Promise.all(
      coursesAssignments.map(async (assignment) => {
        const enrolledCount = await this.enrollmentRepository.count({
          where: { courseId: assignment.courseId },
        });

        const completedCount = await this.enrollmentRepository.count({
          where: {
            courseId: assignment.courseId,
            status: EnrollmentStatus.COMPLETED,
          },
        });

        return {
          id: assignment.course.id,
          courseId: assignment.course.id,
          courseCode: assignment.course.courseCode,
          title: assignment.course.title,
          courseTitle: assignment.course.title,
          description: assignment.course.description || '',
          status: assignment.course.status,
          enrollmentCount: enrolledCount,
          enrolledCount,
          completedCount,
        };
      }),
    );

    return {
      assignedCourses,
      totalPersonnel,
      completedTrainees,
      pendingCertificates,
      courses,
      moderator: {
        navyServiceNumber: moderator.navyServiceNumber,
        personnelId: moderator.personnelId,
        fullName: moderator.fullName,
        rank: moderator.rank || 'N/A',
      },
    };
  }

  async getAssignedCourses(userId: string): Promise<AssignedCourseDto[]> {
    // Get all course assignments for this moderator
    const assignments = await this.courseModeratorRepository.find({
      where: { moderatorId: userId },
      relations: ['course'],
      order: { assignedAt: 'DESC' },
    });

    // Map to DTOs with enrollment counts
    const courses = await Promise.all(
      assignments.map(async (assignment) => {
        // Count enrolled personnel
        const enrolledCount = await this.enrollmentRepository.count({
          where: { courseId: assignment.courseId },
        });

        // Count completed personnel
        const completedCount = await this.enrollmentRepository.count({
          where: {
            courseId: assignment.courseId,
            status: EnrollmentStatus.COMPLETED,
          },
        });

        return {
          courseId: assignment.course.id,
          courseCode: assignment.course.courseCode,
          courseTitle: assignment.course.title,
          courseDescription: assignment.course.description || '',
          status: assignment.course.status,
          enrolledCount,
          completedCount,
          assignedAt: assignment.assignedAt,
        };
      }),
    );

    return courses;
  }

  async getCoursePersonnel(userId: string, courseId: string): Promise<CoursePersonnelDto[]> {
    // Verify moderator is assigned to this course
    const isAssigned = await this.courseModeratorRepository.count({
      where: {
        moderatorId: userId,
        courseId,
      },
    });

    if (isAssigned === 0) {
      throw new ForbiddenException('You are not assigned to this course');
    }

    // Get all enrollments for this course
    const enrollments = await this.enrollmentRepository.find({
      where: { courseId },
      relations: ['personnel'],
      order: { enrolledAt: 'DESC' },
    });

    // Map to DTOs with certificate status
    const personnel = await Promise.all(
      enrollments.map(async (enrollment) => {
        // Check if certificate uploaded
        const certificateCount = await this.documentRepository.count({
          where: {
            personnelId: enrollment.personnelId,
            courseId,
            documentType: DocumentType.CERTIFICATE,
          },
        });

        return {
          personnelId: enrollment.personnel.id,
          navyServiceNumber: enrollment.personnel.navyServiceNumber,
          personnelIdCode: enrollment.personnel.personnelId,
          fullName: enrollment.personnel.fullName,
          rank: enrollment.personnel.rank || 'N/A',
          unitDepartment: enrollment.personnel.unitDepartment || 'N/A',
          status: enrollment.status,
          enrolledAt: enrollment.enrolledAt,
          completedAt: enrollment.completedAt,
          certificateUploaded: certificateCount > 0,
        };
      }),
    );

    return personnel;
  }

  async searchPersonnel(search: string): Promise<PersonnelSearchResultDto[]> {
    if (!search || search.trim().length === 0) {
      return [];
    }

    // Search by name or navy service number
    const personnel = await this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.PERSONNEL })
      .andWhere('user.isActive = :isActive', { isActive: true })
      .andWhere(
        '(user.fullName ILIKE :search OR user.navyServiceNumber ILIKE :search OR user.personnelId ILIKE :search)',
        { search: `%${search}%` },
      )
      .take(20) // Limit to 20 results
      .getMany();

    return personnel.map((p) => ({
      personnelId: p.id,
      navyServiceNumber: p.navyServiceNumber,
      personnelIdCode: p.personnelId,
      fullName: p.fullName,
      rank: p.rank || 'N/A',
      unitDepartment: p.unitDepartment || 'N/A',
    }));
  }

  async verifyCourseAccess(moderatorId: string, courseId: string): Promise<boolean> {
    const count = await this.courseModeratorRepository.count({
      where: {
        moderatorId,
        courseId,
      },
    });

    return count > 0;
  }

  async approveEnrollment(
    userId: string,
    enrollmentId: string,
    action: 'approve' | 'reject',
    reason?: string,
  ): Promise<void> {
    // Get the enrollment
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id: enrollmentId },
      relations: ['course'],
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    // Verify moderator is assigned to this course
    const isAssigned = await this.courseModeratorRepository.count({
      where: {
        moderatorId: userId,
        courseId: enrollment.courseId,
      },
    });

    if (isAssigned === 0) {
      throw new ForbiddenException('You are not assigned to moderate this course');
    }

    // Update enrollment status
    if (action === 'approve') {
      enrollment.status = EnrollmentStatus.IN_PROGRESS;
    } else {
      enrollment.status = EnrollmentStatus.REJECTED;
    }

    await this.enrollmentRepository.save(enrollment);
  }
}
