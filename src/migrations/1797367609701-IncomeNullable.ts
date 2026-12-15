import { MigrationInterface, QueryRunner } from "typeorm";

export class IncomeNullable1797367609701 implements MigrationInterface {
    name = 'IncomeNullable1797367609701'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "income" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "income" SET NOT NULL`);
    }

}
