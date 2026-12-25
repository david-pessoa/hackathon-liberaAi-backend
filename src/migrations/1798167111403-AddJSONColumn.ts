import { MigrationInterface, QueryRunner } from "typeorm";

export class AddJSONColumn1798167111403 implements MigrationInterface {
    name = 'AddJSONColumn1798167111403'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "requests" ADD "questionnaireData" jsonb NOT NULL DEFAULT '{}'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "requests" DROP COLUMN "questionnaireData"`);
    }

}
