import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFieldNameToDocTypeTable1797690288152 implements MigrationInterface {
    name = 'AddFieldNameToDocTypeTable1797690288152'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "document_types" ADD "fieldName" character varying(500)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "document_types" DROP COLUMN "fieldName"`);
    }

}
