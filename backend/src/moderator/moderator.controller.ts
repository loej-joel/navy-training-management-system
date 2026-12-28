import { Controller, Get, Param, Query, Post, Body, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ModeratorService } from './moderator.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { ModeratorDashboardDto } from './dto/moderator-dashboard.dto';
import { AssignedCourseDto } from './dto/assigned-course.dto';
import { CoursePersonnelDto } from './dto/course-personnel.dto';
import { PersonnelSearchResultDto } from './dto/personnel-search.dto';
import { ApproveEnrollmentDto } from './dto/approve-enrollment.dto';

@ApiTags('Moderator')
@ApiBearerAuth('JWT-auth')
@Controller('moderator')
@Roles(UserRole.MODERATOR)
export class ModeratorController {
  constructor(private readonly moderatorService: ModeratorService) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Get moderator dashboard',
    description: 'Get overview statistics for the moderator including assigned courses and personnel counts',
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard data retrieved successfully',
    type: ModeratorDashboardDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires MODERATOR role',
  })
  async getDashboard(
    @CurrentUser('userId') userId: string,
  ): Promise<ModeratorDashboardDto> {
    return this.moderatorService.getDashboard(userId);
  }

  @Get('courses')
  @ApiOperation({
    summary: 'Get assigned courses',
    description: 'Get all courses assigned to the authenticated moderator',
  })
  @ApiResponse({
    status: 200,
    description: 'Assigned courses retrieved successfully',
    type: [AssignedCourseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires MODERATOR role',
  })
  async getAssignedCourses(
    @CurrentUser('userId') userId: string,
  ): Promise<AssignedCourseDto[]> {
    return this.moderatorService.getAssignedCourses(userId);
  }

  @Get('courses/:courseId/personnel')
  @ApiOperation({
    summary: 'Get personnel in assigned course',
    description: 'Get all personnel enrolled in a specific course (must be assigned to the course)',
  })
  @ApiParam({
    name: 'courseId',
    description: 'Course ID (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Course personnel retrieved successfully',
    type: [CoursePersonnelDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - not assigned to this course or requires MODERATOR role',
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found',
  })
  async getCoursePersonnel(
    @CurrentUser('userId') userId: string,
    @Param('courseId') courseId: string,
  ): Promise<CoursePersonnelDto[]> {
    return this.moderatorService.getCoursePersonnel(userId, courseId);
  }

  @Patch('enrollments/:enrollmentId/approve')
  @ApiOperation({
    summary: 'Approve or reject enrollment',
    description: 'Approve or reject a personnel enrollment request',
  })
  @ApiParam({
    name: 'enrollmentId',
    description: 'Enrollment ID (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Enrollment status updated successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - not assigned to this course',
  })
  @ApiResponse({
    status: 404,
    description: 'Enrollment not found',
  })
  async approveEnrollment(
    @CurrentUser('userId') userId: string,
    @Param('enrollmentId') enrollmentId: string,
    @Body() dto: ApproveEnrollmentDto,
  ): Promise<{ message: string }> {
    await this.moderatorService.approveEnrollment(
      userId,
      enrollmentId,
      dto.action,
      dto.reason,
    );
    return {
      message: `Enrollment ${dto.action === 'approve' ? 'approved' : 'rejected'} successfully`,
    };
  }
}

@ApiTags('Personnel')
@ApiBearerAuth('JWT-auth')
@Controller('personnel')
export class PersonnelSearchController {
  constructor(private readonly moderatorService: ModeratorService) {}

  @Get('search')
  @Roles(UserRole.MODERATOR, UserRole.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Search personnel',
    description: 'Search for personnel by name, Navy Service Number, or Personnel ID (for certificate upload)',
  })
  @ApiQuery({
    name: 'q',
    description: 'Search query (name, Navy Service Number, or Personnel ID)',
    example: 'John',
  })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
    type: [PersonnelSearchResultDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires MODERATOR or SUPER_ADMIN role',
  })
  async searchPersonnel(
    @Query('q') search: string,
  ): Promise<PersonnelSearchResultDto[]> {
    return this.moderatorService.searchPersonnel(search);
  }
}
