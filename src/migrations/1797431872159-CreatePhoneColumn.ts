import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePhoneColumn1797431872159 implements MigrationInterface {
    name = 'CreatePhoneColumn1797431872159'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "phone" character varying(15) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phone"`);
    }

}
