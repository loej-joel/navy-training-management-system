import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Course } from './course.entity';

@Entity('course_moderators')
export class CourseModerator {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'course_id' })
  courseId: string;

  @ManyToOne(() => Course, (course) => course.moderators, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @Column({ name: 'moderator_id' })
  moderatorId: string;

  @ManyToOne(() => User, (user) => user.moderatedCourses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'moderator_id' })
  moderator: User;

  @Column({ name: 'assigned_by', nullable: true })
  assignedBy: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_by' })
  assigner: User;

  @CreateDateColumn({ name: 'assigned_at' })
  assignedAt: Date;
}
