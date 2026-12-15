import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPurposeFieldToRequest1797291232111 implements MigrationInterface {
    name = 'AddPurposeFieldToRequest1797291232111'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "status_history" DROP COLUMN "image"`);
        await queryRunner.query(`ALTER TABLE "requests" ADD "purpose" character varying(300)`);
        await queryRunner.query(`ALTER TABLE "status_history" DROP CONSTRAINT "FK_bccfc94f4001464ad5f12daf9eb"`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "analyst_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_4c675567d2a58f0b07cef09c13d"`);
        await queryRunner.query(`ALTER TABLE "comments" ALTER COLUMN "user_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "request_views" DROP CONSTRAINT "FK_a701b486b3add7f7e6e090e57d2"`);
        await queryRunner.query(`ALTER TABLE "request_views" DROP CONSTRAINT "UQ_b58d76b2ac7abbb9f387047390f"`);
        await queryRunner.query(`ALTER TABLE "request_views" ALTER COLUMN "user_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "request_views" ADD CONSTRAINT "UQ_b58d76b2ac7abbb9f387047390f" UNIQUE ("request_id", "user_id")`);
        await queryRunner.query(`ALTER TABLE "status_history" ADD CONSTRAINT "FK_bccfc94f4001464ad5f12daf9eb" FOREIGN KEY ("analyst_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_4c675567d2a58f0b07cef09c13d" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "request_views" ADD CONSTRAINT "FK_a701b486b3add7f7e6e090e57d2" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "request_views" DROP CONSTRAINT "FK_a701b486b3add7f7e6e090e57d2"`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_4c675567d2a58f0b07cef09c13d"`);
        await queryRunner.query(`ALTER TABLE "status_history" DROP CONSTRAINT "FK_bccfc94f4001464ad5f12daf9eb"`);
        await queryRunner.query(`ALTER TABLE "request_views" DROP CONSTRAINT "UQ_b58d76b2ac7abbb9f387047390f"`);
        await queryRunner.query(`ALTER TABLE "request_views" ALTER COLUMN "user_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "request_views" ADD CONSTRAINT "UQ_b58d76b2ac7abbb9f387047390f" UNIQUE ("request_id", "user_id")`);
        await queryRunner.query(`ALTER TABLE "request_views" ADD CONSTRAINT "FK_a701b486b3add7f7e6e090e57d2" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "comments" ALTER COLUMN "user_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_4c675567d2a58f0b07cef09c13d" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "status_history" ALTER COLUMN "analyst_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "status_history" ADD CONSTRAINT "FK_bccfc94f4001464ad5f12daf9eb" FOREIGN KEY ("analyst_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "requests" DROP COLUMN "purpose"`);
        await queryRunner.query(`ALTER TABLE "status_history" ADD "image" bytea`);
    }

}
