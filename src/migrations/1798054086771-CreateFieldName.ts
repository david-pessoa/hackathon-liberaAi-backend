import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateFieldName1798054086771 implements MigrationInterface {
    name = 'CreateFieldName1798054086771'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "modalities" ADD COLUMN IF NOT EXISTS "fieldname" character varying NOT NULL DEFAULT 'modalityName'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "modalities" DROP COLUMN "fieldname"`);
    }

}
