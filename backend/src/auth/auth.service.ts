import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { RefreshToken } from '../entities/refresh-token.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { UserRole } from '../common/enums/user-role.enum';
import { AuditAction } from '../common/enums/audit-action.enum';
import { PersonnelIdGenerator } from '../common/utils/personnel-id.generator';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto, ipAddress?: string): Promise<AuthResponseDto> {
    // Check if passwords match
    if (registerDto.password !== registerDto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    // Check if navy service number already exists
    const existingUser = await this.userRepository.findOne({
      where: { navyServiceNumber: registerDto.navyServiceNumber },
    });

    if (existingUser) {
      throw new ConflictException('Navy Service Number already registered');
    }

    // Generate unique Personnel ID
    let personnelId: string;
    let isUnique = false;
    let attempts = 0;
    const maxAttempts = 10;

    while (!isUnique && attempts < maxAttempts) {
      personnelId = PersonnelIdGenerator.generate();
      const existing = await this.userRepository.findOne({
        where: { personnelId },
      });
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      throw new Error('Failed to generate unique Personnel ID');
    }

    // Hash password
    const bcryptRounds = parseInt(this.configService.get<string>('BCRYPT_ROUNDS', '12'), 10);
    const hashedPassword = await bcrypt.hash(registerDto.password, bcryptRounds);

    // Create user
    const user = this.userRepository.create({
      navyServiceNumber: registerDto.navyServiceNumber,
      personnelId,
      fullName: registerDto.fullName,
      password: hashedPassword,
      email: registerDto.email,
      rank: registerDto.rank,
      unitDepartment: registerDto.unitDepartment,
      serviceCategory: registerDto.serviceCategory,
      role: UserRole.PERSONNEL,
      isActive: true,
    });

    await this.userRepository.save(user);

    // Log registration
    await this.createAuditLog(
      user.id,
      AuditAction.REGISTER,
      'USER',
      user.id,
      ipAddress,
      {
        navyServiceNumber: user.navyServiceNumber,
        personnelId: user.personnelId,
      },
    );

    this.logger.log(`New user registered: ${user.navyServiceNumber} (${user.personnelId})`);

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      user: {
        userId: user.id,
        navyServiceNumber: user.navyServiceNumber,
        personnelId: user.personnelId,
        fullName: user.fullName,
        email: user.email,
        rank: user.rank,
        role: user.role,
      },
    };
  }

  async login(
    loginDto: LoginDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthResponseDto> {
    // Find user by navy service number
    const user = await this.userRepository.findOne({
      where: { navyServiceNumber: loginDto.navyServiceNumber },
    });

    if (!user) {
      // Log failed attempt
      await this.createAuditLog(
        null,
        AuditAction.LOGIN,
        'USER',
        null,
        ipAddress,
        {
          navyServiceNumber: loginDto.navyServiceNumber,
          success: false,
          reason: 'User not found',
        },
        userAgent,
      );

      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user is active
    if (!user.isActive) {
      await this.createAuditLog(user.id, AuditAction.LOGIN, 'USER', user.id, ipAddress, {
        success: false,
        reason: 'Account inactive',
      }, userAgent);

      throw new UnauthorizedException('Account is inactive');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);

    if (!isPasswordValid) {
      // Log failed attempt
      await this.createAuditLog(user.id, AuditAction.LOGIN, 'USER', user.id, ipAddress, {
        success: false,
        reason: 'Invalid password',
      }, userAgent);

      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Log successful login
    await this.createAuditLog(user.id, AuditAction.LOGIN, 'USER', user.id, ipAddress, {
      success: true,
    }, userAgent);

    this.logger.log(`User logged in: ${user.navyServiceNumber}`);

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      user: {
        userId: user.id,
        navyServiceNumber: user.navyServiceNumber,
        personnelId: user.personnelId,
        fullName: user.fullName,
        email: user.email,
        rank: user.rank,
        role: user.role,
      },
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      // Verify refresh token
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      // Check if refresh token exists in database
      const hashedToken = await bcrypt.hash(refreshToken, 10);
      const tokenRecord = await this.refreshTokenRepository.findOne({
        where: { userId: payload.sub },
      });

      if (!tokenRecord) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Check if token has expired
      if (new Date() > tokenRecord.expiresAt) {
        await this.refreshTokenRepository.remove(tokenRecord);
        throw new UnauthorizedException('Refresh token expired');
      }

      // Get user
      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      // Generate new access token
      const accessToken = await this.generateAccessToken(user);

      return { accessToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async logout(userId: string, ipAddress?: string): Promise<void> {
    // Remove refresh tokens
    await this.refreshTokenRepository.delete({ userId });

    // Log logout
    await this.createAuditLog(userId, AuditAction.LOGOUT, 'USER', userId, ipAddress);

    this.logger.log(`User logged out: ${userId}`);
  }

  private async generateTokens(user: User): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const accessToken = await this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    return { accessToken, refreshToken };
  }

  private async generateAccessToken(user: User): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      navyServiceNumber: user.navyServiceNumber,
      personnelId: user.personnelId,
      role: user.role,
    };

    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: this.configService.get<string>('JWT_EXPIRATION', '30m'),
    });
  }

  private async generateRefreshToken(user: User): Promise<string> {
    const payload = {
      sub: user.id,
      type: 'refresh',
    };

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d'),
    });

    // Store refresh token hash in database
    const hashedToken = await bcrypt.hash(refreshToken, 10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    // Remove old refresh tokens for this user
    await this.refreshTokenRepository.delete({ userId: user.id });

    // Create new refresh token record
    const tokenRecord = this.refreshTokenRepository.create({
      userId: user.id,
      tokenHash: hashedToken,
      expiresAt,
    });

    await this.refreshTokenRepository.save(tokenRecord);

    return refreshToken;
  }

  private async createAuditLog(
    userId: string | null,
    action: AuditAction,
    resourceType: string,
    resourceId: string | null,
    ipAddress?: string,
    details?: Record<string, any>,
    userAgent?: string,
  ): Promise<void> {
    const log = this.auditLogRepository.create({
      userId,
      action,
      resourceType,
      resourceId,
      ipAddress,
      userAgent,
      details,
    });

    await this.auditLogRepository.save(log);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
    ipAddress?: string,
  ): Promise<{ message: string }> {
    // Check if new passwords match
    if (newPassword !== confirmPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    // Check if new password is same as current password
    if (currentPassword === newPassword) {
      throw new BadRequestException('New password must be different from current password');
    }

    // Get user
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'navyServiceNumber', 'password', 'isActive'],
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;
    await this.userRepository.save(user);

    // Create audit log
    await this.createAuditLog(
      userId,
      AuditAction.PASSWORD_CHANGE,
      'USER',
      userId,
      ipAddress,
      undefined,
      'User changed their password',
    );

    this.logger.log(`Password changed for user: ${user.navyServiceNumber}`);

    return { message: 'Password changed successfully' };
  }
}
