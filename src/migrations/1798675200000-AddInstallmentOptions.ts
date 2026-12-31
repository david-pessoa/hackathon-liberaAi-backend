import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInstallmentOptions1798675200000 implements MigrationInterface {
  name = 'AddInstallmentOptions1798675200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "modalities" ADD "installment_options" integer array');
    await queryRunner.query('ALTER TABLE "requests" ADD "installments" integer');

    const options: [string, number[]][] = [
      ['personalLoan', [6, 12, 18, 24, 36, 48]],
      ['payrollLoan', [12, 24, 36, 48, 60]],
      ['vehicleLoan', [12, 24, 36, 48, 60]],
      ['homeLoan', [24, 36, 60, 120, 180, 240]],
    ];

    for (const [fieldname, installments] of options) {
      await queryRunner.query(
        `UPDATE "modalities"
         SET "installment_options" = $1, "number_of_installments" = $2
         WHERE "fieldname" = $3 AND "number_of_installments" = 14`,
        [installments, installments[installments.length - 1], fieldname]
      );
    }

    await queryRunner.query(
      `UPDATE "modalities" SET "installment_options" = ARRAY["number_of_installments"]
       WHERE "installment_options" IS NULL AND "number_of_installments" IS NOT NULL`
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const originalOptions: [string, number[]][] = [
      ['personalLoan', [6, 12, 18, 24, 36, 48]],
      ['payrollLoan', [12, 24, 36, 48, 60]],
      ['vehicleLoan', [12, 24, 36, 48, 60]],
      ['homeLoan', [24, 36, 60, 120, 180, 240]],
    ];
    for (const [fieldname, installments] of originalOptions) {
      await queryRunner.query(
        `UPDATE "modalities" SET "number_of_installments" = 14
         WHERE "fieldname" = $1 AND "installment_options" = $2::integer[]
           AND "number_of_installments" = $3`,
        [fieldname, installments, installments[installments.length - 1]]
      );
    }
    await queryRunner.query('ALTER TABLE "requests" DROP COLUMN "installments"');
    await queryRunner.query('ALTER TABLE "modalities" DROP COLUMN "installment_options"');
  }
}
