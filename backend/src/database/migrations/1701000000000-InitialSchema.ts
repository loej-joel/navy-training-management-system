import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1701000000000 implements MigrationInterface {
  name = 'InitialSchema1701000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "navy_service_number" character varying NOT NULL,
        "personnel_id" character varying NOT NULL,
        "full_name" character varying NOT NULL,
        "password" character varying NOT NULL,
        "email" character varying,
        "rank" character varying,
        "unit_department" character varying,
        "service_category" character varying,
        "role" character varying NOT NULL DEFAULT 'PERSONNEL',
        "is_active" boolean NOT NULL DEFAULT true,
        "mfa_enabled" boolean NOT NULL DEFAULT false,
        "mfa_secret" character varying,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "last_login_at" TIMESTAMP,
        CONSTRAINT "UQ_navy_service_number" UNIQUE ("navy_service_number"),
        CONSTRAINT "UQ_personnel_id" UNIQUE ("personnel_id"),
        CONSTRAINT "PK_users" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_users_navy_service_number" ON "users" ("navy_service_number")`);
    await queryRunner.query(`CREATE INDEX "IDX_users_personnel_id" ON "users" ("personnel_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_users_role" ON "users" ("role")`);

    // Create courses table
    await queryRunner.query(`
      CREATE TABLE "courses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "course_code" character varying NOT NULL,
        "title" character varying NOT NULL,
        "description" text,
        "status" character varying NOT NULL DEFAULT 'ACTIVE',
        "created_by" uuid,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_course_code" UNIQUE ("course_code"),
        CONSTRAINT "PK_courses" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_courses_status" ON "courses" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_courses_course_code" ON "courses" ("course_code")`);

    await queryRunner.query(`
      ALTER TABLE "courses" 
      ADD CONSTRAINT "FK_courses_created_by" 
      FOREIGN KEY ("created_by") 
      REFERENCES "users"("id") 
      ON DELETE SET NULL 
      ON UPDATE NO ACTION
    `);

    // Create course_enrollments table
    await queryRunner.query(`
      CREATE TABLE "course_enrollments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "course_id" uuid NOT NULL,
        "personnel_id" uuid NOT NULL,
        "status" character varying NOT NULL DEFAULT 'ENROLLED',
        "enrolled_at" TIMESTAMP NOT NULL DEFAULT now(),
        "completed_at" TIMESTAMP,
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_course_enrollments" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_enrollments_course_id" ON "course_enrollments" ("course_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_enrollments_personnel_id" ON "course_enrollments" ("personnel_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_enrollments_status" ON "course_enrollments" ("status")`);

    await queryRunner.query(`
      ALTER TABLE "course_enrollments" 
      ADD CONSTRAINT "FK_enrollments_course" 
      FOREIGN KEY ("course_id") 
      REFERENCES "courses"("id") 
      ON DELETE CASCADE 
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "course_enrollments" 
      ADD CONSTRAINT "FK_enrollments_personnel" 
      FOREIGN KEY ("personnel_id") 
      REFERENCES "users"("id") 
      ON DELETE CASCADE 
      ON UPDATE NO ACTION
    `);

    // Create course_moderators table
    await queryRunner.query(`
      CREATE TABLE "course_moderators" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "course_id" uuid NOT NULL,
        "moderator_id" uuid NOT NULL,
        "assigned_by" uuid,
        "assigned_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_course_moderators" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_moderators_course_id" ON "course_moderators" ("course_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_moderators_moderator_id" ON "course_moderators" ("moderator_id")`);

    await queryRunner.query(`
      ALTER TABLE "course_moderators" 
      ADD CONSTRAINT "FK_moderators_course" 
      FOREIGN KEY ("course_id") 
      REFERENCES "courses"("id") 
      ON DELETE CASCADE 
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "course_moderators" 
      ADD CONSTRAINT "FK_moderators_moderator" 
      FOREIGN KEY ("moderator_id") 
      REFERENCES "users"("id") 
      ON DELETE CASCADE 
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "course_moderators" 
      ADD CONSTRAINT "FK_moderators_assigned_by" 
      FOREIGN KEY ("assigned_by") 
      REFERENCES "users"("id") 
      ON DELETE SET NULL 
      ON UPDATE NO ACTION
    `);

    // Create documents table
    await queryRunner.query(`
      CREATE TABLE "documents" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "personnel_id" uuid NOT NULL,
        "course_id" uuid NOT NULL,
        "document_type" character varying NOT NULL,
        "filename" character varying NOT NULL,
        "file_path" character varying NOT NULL,
        "file_size" bigint NOT NULL,
        "mime_type" character varying NOT NULL,
        "uploaded_by" uuid NOT NULL,
        "uploaded_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_documents" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_documents_personnel_id" ON "documents" ("personnel_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_documents_course_id" ON "documents" ("course_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_documents_type" ON "documents" ("document_type")`);

    await queryRunner.query(`
      ALTER TABLE "documents" 
      ADD CONSTRAINT "FK_documents_personnel" 
      FOREIGN KEY ("personnel_id") 
      REFERENCES "users"("id") 
      ON DELETE CASCADE 
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "documents" 
      ADD CONSTRAINT "FK_documents_course" 
      FOREIGN KEY ("course_id") 
      REFERENCES "courses"("id") 
      ON DELETE CASCADE 
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "documents" 
      ADD CONSTRAINT "FK_documents_uploader" 
      FOREIGN KEY ("uploaded_by") 
      REFERENCES "users"("id") 
      ON DELETE NO ACTION 
      ON UPDATE NO ACTION
    `);

    // Create audit_logs table
    await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid,
        "action" character varying NOT NULL,
        "resource_type" character varying,
        "resource_id" character varying,
        "ip_address" character varying,
        "user_agent" text,
        "details" jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_audit_logs" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_audit_user_id" ON "audit_logs" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_audit_action" ON "audit_logs" ("action")`);
    await queryRunner.query(`CREATE INDEX "IDX_audit_created_at" ON "audit_logs" ("created_at")`);

    await queryRunner.query(`
      ALTER TABLE "audit_logs" 
      ADD CONSTRAINT "FK_audit_user" 
      FOREIGN KEY ("user_id") 
      REFERENCES "users"("id") 
      ON DELETE SET NULL 
      ON UPDATE NO ACTION
    `);

    // Create refresh_tokens table
    await queryRunner.query(`
      CREATE TABLE "refresh_tokens" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "token_hash" character varying NOT NULL,
        "expires_at" TIMESTAMP NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_refresh_tokens" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_refresh_user_id" ON "refresh_tokens" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_refresh_expires_at" ON "refresh_tokens" ("expires_at")`);

    await queryRunner.query(`
      ALTER TABLE "refresh_tokens" 
      ADD CONSTRAINT "FK_refresh_user" 
      FOREIGN KEY ("user_id") 
      REFERENCES "users"("id") 
      ON DELETE CASCADE 
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "refresh_tokens"`);
    await queryRunner.query(`DROP TABLE "audit_logs"`);
    await queryRunner.query(`DROP TABLE "documents"`);
    await queryRunner.query(`DROP TABLE "course_moderators"`);
    await queryRunner.query(`DROP TABLE "course_enrollments"`);
    await queryRunner.query(`DROP TABLE "courses"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
