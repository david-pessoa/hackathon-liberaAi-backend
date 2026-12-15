import { MigrationInterface, QueryRunner } from "typeorm";

export class DeleteRequestImageColumn1797369708200 implements MigrationInterface {
    name = 'DeleteRequestImageColumn1797369708200'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "requests" DROP COLUMN "image"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "requests" ADD "image" bytea`);
    }

}
