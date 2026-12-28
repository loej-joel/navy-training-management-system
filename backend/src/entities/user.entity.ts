import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { UserRole } from '../common/enums/user-role.enum';
import { CourseEnrollment } from './course-enrollment.entity';
import { CourseModerator } from './course-moderator.entity';
import { Document } from './document.entity';
import { AuditLog } from './audit-log.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, name: 'navy_service_number' })
  navyServiceNumber: string;

  @Column({ unique: true, name: 'personnel_id' })
  personnelId: string;

  @Column({ name: 'full_name' })
  fullName: string;

  @Column()
  @Exclude()
  password: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  rank: string;

  @Column({ nullable: true, name: 'unit_department' })
  unitDepartment: string;

  @Column({ nullable: true, name: 'service_category' })
  serviceCategory: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.PERSONNEL,
  })
  role: UserRole;

  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @Column({ default: false, name: 'mfa_enabled' })
  mfaEnabled: boolean;

  @Column({ nullable: true, name: 'mfa_secret' })
  @Exclude()
  mfaSecret: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ nullable: true, name: 'last_login_at', type: 'timestamp' })
  lastLoginAt: Date;

  // Relations
  @OneToMany(() => CourseEnrollment, (enrollment) => enrollment.personnel)
  enrollments: CourseEnrollment[];

  @OneToMany(() => CourseModerator, (moderator) => moderator.moderator)
  moderatedCourses: CourseModerator[];

  @OneToMany(() => Document, (document) => document.personnel)
  documents: Document[];

  @OneToMany(() => AuditLog, (log) => log.user)
  auditLogs: AuditLog[];
}
