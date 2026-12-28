import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { User } from '../../entities/user.entity';
import { UserRole } from '../../common/enums/user-role.enum';
import { PersonnelIdGenerator } from '../../common/utils/personnel-id.generator';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
  ) {}

  async onModuleInit() {
    await this.seedDefaultAdmin();
  }

  private async seedDefaultAdmin() {
    try {
      const adminNavyNumber = this.configService.get<string>(
        'ADMIN_NAVY_NUMBER',
        'ADMIN001',
      );

      // Check if admin already exists
      const existingAdmin = await this.userRepository.findOne({
        where: { navyServiceNumber: adminNavyNumber },
      });

      if (existingAdmin) {
        this.logger.log('Default admin account already exists');
        return;
      }

      // Create default admin
      const adminPassword = this.configService.get<string>(
        'ADMIN_PASSWORD',
        'ChangeThisPassword123!',
      );

      const hashedPassword = await bcrypt.hash(
        adminPassword,
        parseInt(this.configService.get<string>('BCRYPT_ROUNDS', '12'), 10),
      );

      const admin = this.userRepository.create({
        navyServiceNumber: adminNavyNumber,
        personnelId: PersonnelIdGenerator.generate(),
        fullName: this.configService.get<string>(
          'ADMIN_FULL_NAME',
          'System Administrator',
        ),
        password: hashedPassword,
        email: 'admin@navy.mil.ng',
        role: UserRole.SUPER_ADMIN,
        isActive: true,
      });

      await this.userRepository.save(admin);

      this.logger.log('✅ Default Super Admin account created successfully');
      this.logger.log(`   Navy Service Number: ${adminNavyNumber}`);
      this.logger.log(`   Personnel ID: ${admin.personnelId}`);
      this.logger.warn(
        '   ⚠️  IMPORTANT: Change the default password immediately!',
      );
    } catch (error) {
      this.logger.error('Failed to seed default admin', error.stack);
    }
  }

  /**
   * Optional: Seed sample data for development/testing
   * Call this manually when needed
   */
  async seedSampleData() {
    try {
      this.logger.log('Seeding sample data...');

      // Check if sample data already exists
      const personnelCount = await this.userRepository.count({
        where: { role: UserRole.PERSONNEL },
      });

      if (personnelCount > 0) {
        this.logger.log('Sample data already exists');
        return;
      }

      const bcryptRounds = parseInt(this.configService.get<string>('BCRYPT_ROUNDS', '12'), 10);
      const defaultPassword = await bcrypt.hash('Navy123!', bcryptRounds);

      // Create sample moderator
      const moderator = this.userRepository.create({
        navyServiceNumber: 'MOD001',
        personnelId: PersonnelIdGenerator.generate(),
        fullName: 'John Moderator',
        password: defaultPassword,
        email: 'moderator@navy.mil.ng',
        rank: 'Lieutenant',
        unitDepartment: 'Training Command',
        role: UserRole.MODERATOR,
        isActive: true,
      });

      await this.userRepository.save(moderator);

      // Create sample personnel
      const personnel = [];
      for (let i = 1; i <= 5; i++) {
        const person = this.userRepository.create({
          navyServiceNumber: `NN${String(i).padStart(6, '0')}`,
          personnelId: PersonnelIdGenerator.generate(),
          fullName: `Personnel ${i}`,
          password: defaultPassword,
          email: `personnel${i}@navy.mil.ng`,
          rank: i % 2 === 0 ? 'Petty Officer' : 'Seaman',
          unitDepartment: i % 2 === 0 ? 'Operations' : 'Engineering',
          role: UserRole.PERSONNEL,
          isActive: true,
        });
        personnel.push(person);
      }

      await this.userRepository.save(personnel);

      this.logger.log('✅ Sample data seeded successfully');
      this.logger.log('   Created: 1 Moderator, 5 Personnel');
      this.logger.log('   Default password for all: Navy123!');
    } catch (error) {
      this.logger.error('Failed to seed sample data', error.stack);
    }
  }
}
