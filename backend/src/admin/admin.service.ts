import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In } from 'typeorm';
import { User } from '../entities/user.entity';
import { Course } from '../entities/course.entity';
import { CourseModerator } from '../entities/course-moderator.entity';
import { CourseEnrollment } from '../entities/course-enrollment.entity';
import { Document } from '../entities/document.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { CourseStatus } from '../common/enums/course-status.enum';
import { EnrollmentStatus } from '../common/enums/enrollment-status.enum';
import { DocumentType } from '../common/enums/document-type.enum';
import { AuditAction } from '../common/enums/audit-action.enum';
import { PaginationDto, PaginationMeta, PaginatedResponse } from '../common/dto/pagination.dto';
import { AdminDashboardDto } from './dto/admin-dashboard.dto';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { UpdatePersonnelDto } from './dto/update-personnel.dto';
import { CourseCompletionDto } from './dto/course-completion.dto';

@Injectable()
export class AdminService {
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
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async getDashboard(): Promise<AdminDashboardDto> {
    // Count total personnel
    const totalPersonnel = await this.userRepository.count({
      where: { role: UserRole.PERSONNEL },
    });

    // Count total moderators
    const totalModerators = await this.userRepository.count({
      where: { role: UserRole.MODERATOR },
    });

    // Count total courses
    const totalCourses = await this.courseRepository.count();

    // Count active courses
    const activeCourses = await this.courseRepository.count({
      where: { status: CourseStatus.ACTIVE },
    });

    // Count total enrollments
    const totalEnrollments = await this.enrollmentRepository.count();

    // Count completed enrollments
    const completedEnrollments = await this.enrollmentRepository.count({
      where: { status: EnrollmentStatus.COMPLETED },
    });

    // Count in-progress enrollments
    const inProgressEnrollments = await this.enrollmentRepository.count({
      where: { status: EnrollmentStatus.IN_PROGRESS },
    });

    // Count total certificates
    const totalCertificates = await this.documentRepository.count({
      where: { documentType: DocumentType.CERTIFICATE },
    });

    // Count total completed records
    const totalCompletedRecords = completedEnrollments;

    // Get recent activities (last 10)
    const recentLogs = await this.auditLogRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: 10,
    });

    const recentActivities = recentLogs.map((log) => ({
      action: log.action,
      userName: log.user ? log.user.fullName : 'System',
      timestamp: log.createdAt,
    }));

    return {
      totalPersonnel,
      totalModerators,
      totalCourses,
      activeCourses,
      totalCompletedRecords,
      totalEnrollments,
      completedEnrollments,
      inProgressEnrollments,
      totalCertificates,
      recentActivities,
      recentActivity: recentActivities, // Alias for frontend compatibility
    };
  }

  async getAllPersonnel(
    pagination: PaginationDto,
    search?: string,
    rank?: string,
    unitDepartment?: string,
  ): Promise<PaginatedResponse<User>> {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: UserRole.PERSONNEL });

    // Apply filters
    if (search) {
      queryBuilder.andWhere(
        '(user.fullName ILIKE :search OR user.navyServiceNumber ILIKE :search OR user.personnelId ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (rank) {
      queryBuilder.andWhere('user.rank ILIKE :rank', { rank: `%${rank}%` });
    }

    if (unitDepartment) {
      queryBuilder.andWhere('user.unitDepartment ILIKE :unit', {
        unit: `%${unitDepartment}%`,
      });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Get paginated results
    const items = await queryBuilder
      .select([
        'user.id',
        'user.navyServiceNumber',
        'user.personnelId',
        'user.fullName',
        'user.email',
        'user.rank',
        'user.unitDepartment',
        'user.serviceCategory',
        'user.isActive',
        'user.createdAt',
        'user.lastLoginAt',
      ])
      .orderBy('user.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getMany();

    return {
      items,
      pagination: new PaginationMeta(page, limit, total),
    };
  }

  async getPersonnelById(personnelId: string): Promise<User> {
    const personnel = await this.userRepository.findOne({
      where: { id: personnelId, role: UserRole.PERSONNEL },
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

    if (!personnel) {
      throw new NotFoundException('Personnel not found');
    }

    return personnel;
  }

  async updatePersonnel(
    personnelId: string,
    updateDto: UpdatePersonnelDto,
    adminId: string,
  ): Promise<User> {
    const personnel = await this.userRepository.findOne({
      where: { id: personnelId },
    });

    if (!personnel) {
      throw new NotFoundException('Personnel not found');
    }

    // Check if navyServiceNumber is being changed and is unique
    if (updateDto.navyServiceNumber && updateDto.navyServiceNumber !== personnel.navyServiceNumber) {
      const existing = await this.userRepository.findOne({
        where: { navyServiceNumber: updateDto.navyServiceNumber },
      });

      if (existing) {
        throw new ConflictException('Navy Service Number already exists');
      }
    }

    // Check if personnelId is being changed and is unique
    if (updateDto.personnelId && updateDto.personnelId !== personnel.personnelId) {
      const existing = await this.userRepository.findOne({
        where: { personnelId: updateDto.personnelId },
      });

      if (existing) {
        throw new ConflictException('Personnel ID already exists');
      }
    }

    // Update fields
    Object.assign(personnel, updateDto);

    await this.userRepository.save(personnel);

    // Log the update
    await this.createAuditLog(
      adminId,
      AuditAction.USER_UPDATED,
      'USER',
      personnelId,
      { updatedFields: Object.keys(updateDto) },
    );

    // Return updated personnel without password
    delete personnel.password;
    return personnel;
  }

  async getAllModerators(pagination: PaginationDto): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [moderators, total] = await this.userRepository.findAndCount({
      where: { role: UserRole.MODERATOR },
      select: [
        'id',
        'navyServiceNumber',
        'personnelId',
        'fullName',
        'email',
        'rank',
        'unitDepartment',
        'isActive',
        'createdAt',
      ],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    // Add assigned courses count to each moderator
    const items = await Promise.all(
      moderators.map(async (moderator) => {
        const assignedCoursesCount = await this.courseModeratorRepository.count({
          where: { moderatorId: moderator.id },
        });

        return {
          ...moderator,
          assignedCoursesCount,
        };
      }),
    );

    return {
      items,
      pagination: new PaginationMeta(page, limit, total),
    };
  }

  async getModeratorById(moderatorId: string) {
    const moderator = await this.userRepository.findOne({
      where: { id: moderatorId, role: UserRole.MODERATOR },
      select: [
        'id',
        'navyServiceNumber',
        'personnelId',
        'fullName',
        'email',
        'rank',
        'unitDepartment',
        'isActive',
        'createdAt',
      ],
    });

    if (!moderator) {
      throw new NotFoundException('Moderator not found');
    }

    // Get assigned courses
    const assignments = await this.courseModeratorRepository.find({
      where: { moderatorId },
      relations: ['course'],
    });

    return {
      ...moderator,
      assignedCourses: assignments.map((a) => ({
        courseId: a.course.id,
        courseCode: a.course.courseCode,
        courseTitle: a.course.title,
        assignedAt: a.assignedAt,
      })),
    };
  }

  async getAllCourses(pagination: PaginationDto, search?: string): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const queryBuilder = this.courseRepository.createQueryBuilder('course');

    if (search) {
      queryBuilder.where(
        '(course.title ILIKE :search OR course.courseCode ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const total = await queryBuilder.getCount();

    const courses = await queryBuilder
      .leftJoinAndSelect('course.creator', 'creator')
      .select([
        'course.id',
        'course.courseCode',
        'course.title',
        'course.description',
        'course.duration',
        'course.status',
        'course.createdAt',
        'course.updatedAt',
        'creator.fullName',
      ])
      .orderBy('course.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getMany();

    // Add enrollment and moderator counts to each course
    const items = await Promise.all(
      courses.map(async (course) => {
        const enrollmentCount = await this.enrollmentRepository.count({
          where: { courseId: course.id },
        });

        const moderatorCount = await this.courseModeratorRepository.count({
          where: { courseId: course.id },
        });

        return {
          ...course,
          enrollmentCount,
          moderatorCount,
        };
      }),
    );

    return {
      items,
      pagination: new PaginationMeta(page, limit, total),
    };
  }

  async getCourseById(courseId: string) {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['creator'],
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Get enrollment statistics
    const enrolledCount = await this.enrollmentRepository.count({
      where: { courseId },
    });

    const completedCount = await this.enrollmentRepository.count({
      where: { courseId, status: EnrollmentStatus.COMPLETED },
    });

    // Get assigned moderators
    const moderators = await this.courseModeratorRepository.find({
      where: { courseId },
      relations: ['moderator'],
    });

    return {
      ...course,
      statistics: {
        enrolledCount,
        completedCount,
      },
      moderators: moderators.map((m) => ({
        moderatorId: m.moderator.id,
        fullName: m.moderator.fullName,
        assignedAt: m.assignedAt,
      })),
    };
  }

  async createCourse(createDto: CreateCourseDto, adminId: string): Promise<Course> {
    // Check if course code already exists
    const existing = await this.courseRepository.findOne({
      where: { courseCode: createDto.courseCode },
    });

    if (existing) {
      throw new ConflictException('Course code already exists');
    }

    const course = this.courseRepository.create({
      ...createDto,
      createdBy: adminId,
    });

    await this.courseRepository.save(course);

    // Log the creation
    await this.createAuditLog(adminId, AuditAction.COURSE_CREATED, 'COURSE', course.id, {
      courseCode: course.courseCode,
      title: course.title,
    });

    return course;
  }

  async updateCourse(courseId: string, updateDto: UpdateCourseDto, adminId: string): Promise<Course> {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    Object.assign(course, updateDto);

    await this.courseRepository.save(course);

    // Log the update
    await this.createAuditLog(adminId, AuditAction.COURSE_UPDATED, 'COURSE', courseId, {
      updatedFields: Object.keys(updateDto),
    });

    return course;
  }

  async deleteCourse(courseId: string, adminId: string): Promise<void> {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Soft delete by setting status to INACTIVE
    course.status = CourseStatus.INACTIVE;
    await this.courseRepository.save(course);

    // Log the deletion
    await this.createAuditLog(adminId, AuditAction.COURSE_UPDATED, 'COURSE', courseId, {
      action: 'deleted',
    });
  }

  async assignModeratorToCourse(
    courseId: string,
    moderatorId: string,
    adminId: string,
  ): Promise<void> {
    // Verify course exists
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Verify moderator exists and has MODERATOR role
    const moderator = await this.userRepository.findOne({
      where: { id: moderatorId, role: UserRole.MODERATOR },
    });

    if (!moderator) {
      throw new NotFoundException('Moderator not found or user is not a moderator');
    }

    // Check if already assigned
    const existing = await this.courseModeratorRepository.findOne({
      where: { courseId, moderatorId },
    });

    if (existing) {
      throw new ConflictException('Moderator already assigned to this course');
    }

    // Create assignment
    const assignment = this.courseModeratorRepository.create({
      courseId,
      moderatorId,
      assignedBy: adminId,
    });

    await this.courseModeratorRepository.save(assignment);

    // Log the assignment
    await this.createAuditLog(adminId, AuditAction.MODERATOR_ASSIGNED, 'COURSE', courseId, {
      moderatorId,
      moderatorName: moderator.fullName,
    });
  }

  async removeModeratorFromCourse(
    courseId: string,
    moderatorId: string,
    adminId: string,
  ): Promise<void> {
    const assignment = await this.courseModeratorRepository.findOne({
      where: { courseId, moderatorId },
    });

    if (!assignment) {
      throw new NotFoundException('Moderator assignment not found');
    }

    await this.courseModeratorRepository.remove(assignment);

    // Log the removal
    await this.createAuditLog(adminId, AuditAction.MODERATOR_REMOVED, 'COURSE', courseId, {
      moderatorId,
    });
  }

  async getCourseCompletions(
    courseId: string,
    pagination: PaginationDto,
  ): Promise<PaginatedResponse<CourseCompletionDto>> {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    // Verify course exists
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Get enrollments
    const [enrollments, total] = await this.enrollmentRepository.findAndCount({
      where: { courseId },
      relations: ['personnel'],
      order: { enrolledAt: 'DESC' },
      skip,
      take: limit,
    });

    // Map to DTOs with certificate availability
    const items = await Promise.all(
      enrollments.map(async (enrollment, index) => {
        const certificateCount = await this.documentRepository.count({
          where: {
            personnelId: enrollment.personnelId,
            courseId,
            documentType: DocumentType.CERTIFICATE,
          },
        });

        return {
          serialNumber: skip + index + 1,
          fullName: enrollment.personnel.fullName,
          navyServiceNumber: enrollment.personnel.navyServiceNumber,
          status: enrollment.status,
          completedAt: enrollment.completedAt,
          certificateAvailable: certificateCount > 0,
        };
      }),
    );

    return {
      items,
      pagination: new PaginationMeta(page, limit, total),
    };
  }

  async getAuditLogs(pagination: PaginationDto): Promise<PaginatedResponse<AuditLog>> {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [items, total] = await this.auditLogRepository.findAndCount({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      items,
      pagination: new PaginationMeta(page, limit, total),
    };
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
