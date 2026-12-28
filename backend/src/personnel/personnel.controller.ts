import { Controller, Get, Post, Param, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { PersonnelService } from './personnel.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { PersonnelDashboardDto } from './dto/personnel-dashboard.dto';
import { PersonnelCourseDto } from './dto/personnel-course.dto';
import { PersonnelCertificateDto } from './dto/personnel-certificate.dto';

@ApiTags('Personnel')
@ApiBearerAuth('JWT-auth')
@Controller('personnel')
@Roles(UserRole.PERSONNEL)
export class PersonnelController {
  constructor(private readonly personnelService: PersonnelService) {}

  @Get('me/dashboard')
  @ApiOperation({
    summary: 'Get personnel dashboard overview',
    description: 'Get dashboard statistics including courses completed, remaining, and completion percentage',
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard data retrieved successfully',
    type: PersonnelDashboardDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires PERSONNEL role',
  })
  async getDashboard(
    @CurrentUser('userId') userId: string,
  ): Promise<PersonnelDashboardDto> {
    return this.personnelService.getDashboard(userId);
  }

  @Get('me/courses')
  @ApiOperation({
    summary: 'Get my courses',
    description: 'Get all courses enrolled by the authenticated personnel',
  })
  @ApiResponse({
    status: 200,
    description: 'Courses retrieved successfully',
    type: [PersonnelCourseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires PERSONNEL role',
  })
  async getMyCourses(
    @CurrentUser('userId') userId: string,
  ): Promise<PersonnelCourseDto[]> {
    return this.personnelService.getMyCourses(userId);
  }

  @Get('me/certificates')
  @ApiOperation({
    summary: 'Get my certificates',
    description: 'Get all certificates earned by the authenticated personnel',
  })
  @ApiResponse({
    status: 200,
    description: 'Certificates retrieved successfully',
    type: [PersonnelCertificateDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires PERSONNEL role',
  })
  async getMyCertificates(
    @CurrentUser('userId') userId: string,
  ): Promise<PersonnelCertificateDto[]> {
    return this.personnelService.getMyCertificates(userId);
  }

  @Get('me/profile')
  @ApiOperation({
    summary: 'Get my profile',
    description: 'Get authenticated personnel profile information',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires PERSONNEL role',
  })
  async getMyProfile(@CurrentUser('userId') userId: string) {
    return this.personnelService.getMyProfile(userId);
  }

  @Get('available-courses')
  @ApiOperation({
    summary: 'Get available courses',
    description: 'Get all active courses available for enrollment',
  })
  @ApiResponse({
    status: 200,
    description: 'Available courses retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getAvailableCourses(@CurrentUser('userId') userId: string) {
    return this.personnelService.getAvailableCourses(userId);
  }

  @Post('enroll/:courseId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Enroll in a course',
    description: 'Enroll the authenticated personnel in a course',
  })
  @ApiParam({
    name: 'courseId',
    description: 'Course ID to enroll in',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully enrolled in course',
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Already enrolled in this course',
  })
  async enrollInCourse(
    @Param('courseId') courseId: string,
    @CurrentUser('userId') userId: string,
  ) {
    await this.personnelService.enrollInCourse(userId, courseId);
    return { message: 'Successfully enrolled in course' };
  }
}
