import { MigrationInterface, QueryRunner } from "typeorm";

export class FixStatusHistoryTable1797904955722 implements MigrationInterface {
    name = 'FixStatusHistoryTable1797904955722'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "observation" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "observation" SET NOT NULL`);
    }

}
