import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRejectedStatus1797901521266 implements MigrationInterface {
    name = 'AddRejectedStatus1797901521266'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "modality_document_type" DROP CONSTRAINT "FK_4aa70945e6999dd939c9fd12f94"`);
        await queryRunner.query(`ALTER TYPE "public"."status_history_previousstatus_enum" RENAME TO "status_history_previousstatus_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."status_history_previousstatus_enum" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED', 'REJECTED')`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "previousStatus" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "previousStatus" TYPE "public"."status_history_previousstatus_enum" USING "previousStatus"::"text"::"public"."status_history_previousstatus_enum"`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "previousStatus" SET DEFAULT 'REQUESTED'`);
        await queryRunner.query(`DROP TYPE "public"."status_history_previousstatus_enum_old"`);
        await queryRunner.query(`ALTER TYPE "public"."status_history_newstatus_enum" RENAME TO "status_history_newstatus_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."status_history_newstatus_enum" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED', 'REJECTED')`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "newStatus" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "newStatus" TYPE "public"."status_history_newstatus_enum" USING "newStatus"::"text"::"public"."status_history_newstatus_enum"`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "newStatus" SET DEFAULT 'UNDER_ANALYSIS'`);
        await queryRunner.query(`DROP TYPE "public"."status_history_newstatus_enum_old"`);
        await queryRunner.query(`ALTER TABLE "document_types" ALTER COLUMN "fieldName" SET NOT NULL`);
        await queryRunner.query(`ALTER TYPE "public"."requests_status_enum" RENAME TO "requests_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."requests_status_enum" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED', 'REJECTED')`);
        await queryRunner.query(`ALTER TABLE "requests" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "requests" ALTER COLUMN "status" TYPE "public"."requests_status_enum" USING "status"::"text"::"public"."requests_status_enum"`);
        await queryRunner.query(`ALTER TABLE "requests" ALTER COLUMN "status" SET DEFAULT 'REQUESTED'`);
        await queryRunner.query(`DROP TYPE "public"."requests_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "modality_document_type" ADD CONSTRAINT "FK_4aa70945e6999dd939c9fd12f94" FOREIGN KEY ("documentTypesId") REFERENCES "document_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "modality_document_type" DROP CONSTRAINT "FK_4aa70945e6999dd939c9fd12f94"`);
        await queryRunner.query(`CREATE TYPE "public"."requests_status_enum_old" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED')`);
        await queryRunner.query(`ALTER TABLE "requests" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "requests" ALTER COLUMN "status" TYPE "public"."requests_status_enum_old" USING "status"::"text"::"public"."requests_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "requests" ALTER COLUMN "status" SET DEFAULT 'REQUESTED'`);
        await queryRunner.query(`DROP TYPE "public"."requests_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."requests_status_enum_old" RENAME TO "requests_status_enum"`);
        await queryRunner.query(`ALTER TABLE "document_types" ALTER COLUMN "fieldName" DROP NOT NULL`);
        await queryRunner.query(`CREATE TYPE "public"."status_history_newstatus_enum_old" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED')`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "newStatus" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "newStatus" TYPE "public"."status_history_newstatus_enum_old" USING "newStatus"::"text"::"public"."status_history_newstatus_enum_old"`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "newStatus" SET DEFAULT 'UNDER_ANALYSIS'`);
        await queryRunner.query(`DROP TYPE "public"."status_history_newstatus_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."status_history_newstatus_enum_old" RENAME TO "status_history_newstatus_enum"`);
        await queryRunner.query(`CREATE TYPE "public"."status_history_previousstatus_enum_old" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED')`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "previousStatus" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "previousStatus" TYPE "public"."status_history_previousstatus_enum_old" USING "previousStatus"::"text"::"public"."status_history_previousstatus_enum_old"`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "previousStatus" SET DEFAULT 'REQUESTED'`);
        await queryRunner.query(`DROP TYPE "public"."status_history_previousstatus_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."status_history_previousstatus_enum_old" RENAME TO "status_history_previousstatus_enum"`);
        await queryRunner.query(`ALTER TABLE "modality_document_type" ADD CONSTRAINT "FK_4aa70945e6999dd939c9fd12f94" FOREIGN KEY ("documentTypesId") REFERENCES "document_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
