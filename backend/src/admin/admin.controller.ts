import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AdminDashboardDto } from './dto/admin-dashboard.dto';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { UpdatePersonnelDto } from './dto/update-personnel.dto';
import { AssignModeratorDto } from './dto/assign-moderator.dto';

@ApiTags('Admin')
@ApiBearerAuth('JWT-auth')
@Controller('admin')
@Roles(UserRole.SUPER_ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ==================== Dashboard ====================

  @Get('dashboard')
  @ApiOperation({
    summary: 'Get admin dashboard',
    description: 'Get system-wide statistics and recent activities',
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard data retrieved successfully',
    type: AdminDashboardDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - requires SUPER_ADMIN role',
  })
  async getDashboard(): Promise<AdminDashboardDto> {
    return this.adminService.getDashboard();
  }

  // ==================== Personnel Management ====================

  @Get('personnel')
  @ApiOperation({
    summary: 'Get all personnel',
    description: 'Get paginated list of all personnel with optional filters',
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'search', required: false, description: 'Search by name or service number' })
  @ApiQuery({ name: 'rank', required: false, description: 'Filter by rank' })
  @ApiQuery({ name: 'unitDepartment', required: false, description: 'Filter by unit/department' })
  @ApiResponse({
    status: 200,
    description: 'Personnel list retrieved successfully',
  })
  async getAllPersonnel(
    @Query() pagination: PaginationDto,
    @Query('search') search?: string,
    @Query('rank') rank?: string,
    @Query('unitDepartment') unitDepartment?: string,
  ) {
    return this.adminService.getAllPersonnel(pagination, search, rank, unitDepartment);
  }

  @Get('personnel/:id')
  @ApiOperation({
    summary: 'Get personnel by ID',
    description: 'Get detailed information about a specific personnel',
  })
  @ApiParam({
    name: 'id',
    description: 'Personnel user ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Personnel details retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Personnel not found',
  })
  async getPersonnelById(@Param('id') id: string) {
    return this.adminService.getPersonnelById(id);
  }

  @Patch('personnel/:id')
  @ApiOperation({
    summary: 'Update personnel',
    description: 'Update personnel information including Navy Service Number and Personnel ID (must be unique)',
  })
  @ApiParam({
    name: 'id',
    description: 'Personnel user ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Personnel updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Personnel not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Navy Service Number or Personnel ID already exists',
  })
  async updatePersonnel(
    @Param('id') id: string,
    @Body() updateDto: UpdatePersonnelDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.adminService.updatePersonnel(id, updateDto, adminId);
  }

  // ==================== Moderator Management ====================

  @Get('moderators')
  @ApiOperation({
    summary: 'Get all moderators',
    description: 'Get paginated list of all moderators',
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiResponse({
    status: 200,
    description: 'Moderators list retrieved successfully',
  })
  async getAllModerators(@Query() pagination: PaginationDto) {
    return this.adminService.getAllModerators(pagination);
  }

  @Get('moderators/:id')
  @ApiOperation({
    summary: 'Get moderator by ID',
    description: 'Get detailed information about a specific moderator including assigned courses',
  })
  @ApiParam({
    name: 'id',
    description: 'Moderator user ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Moderator details retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Moderator not found',
  })
  async getModeratorById(@Param('id') id: string) {
    return this.adminService.getModeratorById(id);
  }

  // ==================== Course Management ====================

  @Get('courses')
  @ApiOperation({
    summary: 'Get all courses',
    description: 'Get paginated list of all courses with optional search',
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'search', required: false, description: 'Search by title or course code' })
  @ApiResponse({
    status: 200,
    description: 'Courses list retrieved successfully',
  })
  async getAllCourses(
    @Query() pagination: PaginationDto,
    @Query('search') search?: string,
  ) {
    return this.adminService.getAllCourses(pagination, search);
  }

  @Get('courses/:id')
  @ApiOperation({
    summary: 'Get course by ID',
    description: 'Get detailed information about a specific course including statistics and assigned moderators',
  })
  @ApiParam({
    name: 'id',
    description: 'Course ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Course details retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found',
  })
  async getCourseById(@Param('id') id: string) {
    return this.adminService.getCourseById(id);
  }

  @Post('courses')
  @ApiOperation({
    summary: 'Create new course',
    description: 'Create a new training course',
  })
  @ApiResponse({
    status: 201,
    description: 'Course created successfully',
  })
  @ApiResponse({
    status: 409,
    description: 'Course code already exists',
  })
  async createCourse(
    @Body() createDto: CreateCourseDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.adminService.createCourse(createDto, adminId);
  }

  @Patch('courses/:id')
  @ApiOperation({
    summary: 'Update course',
    description: 'Update course information',
  })
  @ApiParam({
    name: 'id',
    description: 'Course ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Course updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found',
  })
  async updateCourse(
    @Param('id') id: string,
    @Body() updateDto: UpdateCourseDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.adminService.updateCourse(id, updateDto, adminId);
  }

  @Delete('courses/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete course',
    description: 'Delete a training course (soft delete)',
  })
  @ApiParam({
    name: 'id',
    description: 'Course ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Course deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found',
  })
  async deleteCourse(
    @Param('id') id: string,
    @CurrentUser('userId') adminId: string,
  ) {
    await this.adminService.deleteCourse(id, adminId);
    return { message: 'Course deleted successfully' };
  }

  // ==================== Course Moderator Assignment ====================

  @Post('courses/:courseId/moderators')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Assign moderator to course',
    description: 'Assign a moderator to manage a specific course',
  })
  @ApiParam({
    name: 'courseId',
    description: 'Course ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Moderator assigned successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Course or moderator not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Moderator already assigned to this course',
  })
  async assignModerator(
    @Param('courseId') courseId: string,
    @Body() assignDto: AssignModeratorDto,
    @CurrentUser('userId') adminId: string,
  ) {
    await this.adminService.assignModeratorToCourse(
      courseId,
      assignDto.moderatorId,
      adminId,
    );
    return { message: 'Moderator assigned successfully' };
  }

  @Delete('courses/:courseId/moderators/:moderatorId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Remove moderator from course',
    description: 'Remove a moderator assignment from a course',
  })
  @ApiParam({
    name: 'courseId',
    description: 'Course ID',
  })
  @ApiParam({
    name: 'moderatorId',
    description: 'Moderator user ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Moderator removed successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Assignment not found',
  })
  async removeModerator(
    @Param('courseId') courseId: string,
    @Param('moderatorId') moderatorId: string,
    @CurrentUser('userId') adminId: string,
  ) {
    await this.adminService.removeModeratorFromCourse(courseId, moderatorId, adminId);
    return { message: 'Moderator removed successfully' };
  }

  // ==================== Course Completions ====================

  @Get('courses/:courseId/completions')
  @ApiOperation({
    summary: 'Get course completion roster',
    description: 'Get paginated list of all personnel enrolled in a course with completion status',
  })
  @ApiParam({
    name: 'courseId',
    description: 'Course ID',
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiResponse({
    status: 200,
    description: 'Course completions retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found',
  })
  async getCourseCompletions(
    @Param('courseId') courseId: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.adminService.getCourseCompletions(courseId, pagination);
  }

  // ==================== Audit Logs ====================

  @Get('audit-logs')
  @ApiOperation({
    summary: 'Get system audit logs',
    description: 'Get paginated list of all system audit logs',
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiResponse({
    status: 200,
    description: 'Audit logs retrieved successfully',
  })
  async getAuditLogs(@Query() pagination: PaginationDto) {
    return this.adminService.getAuditLogs(pagination);
  }
}
