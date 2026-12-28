import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDurationToCourse1798385541015 implements MigrationInterface {
    name = 'AddDurationToCourse1798385541015'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "courses" ADD "duration" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "duration"`);
    }

}
