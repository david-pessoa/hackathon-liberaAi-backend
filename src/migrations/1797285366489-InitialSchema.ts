import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1797285366489 implements MigrationInterface {
    name = 'InitialSchema1797285366489'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."status_history_previousstatus_enum" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TYPE "public"."status_history_newstatus_enum" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TABLE "status_history" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "observation" character varying NOT NULL, "previousStatus" "public"."status_history_previousstatus_enum" NOT NULL DEFAULT 'REQUESTED', "newStatus" "public"."status_history_newstatus_enum" NOT NULL DEFAULT 'UNDER_ANALYSIS', "image" bytea, "request_id" uuid NOT NULL, "analyst_id" uuid, CONSTRAINT "PK_271a5228edb4eeb41bc01d58fac" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "comments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "content" character varying NOT NULL, "request_id" uuid NOT NULL, "user_id" uuid, CONSTRAINT "PK_8bf68bc960f2b69e818bdb90dcb" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "request_views" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "viewed_at" TIMESTAMP NOT NULL DEFAULT now(), "request_id" uuid NOT NULL, "user_id" uuid, CONSTRAINT "UQ_b58d76b2ac7abbb9f387047390f" UNIQUE ("request_id", "user_id"), CONSTRAINT "PK_708a059666f0f91c210b407d2d0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "cpf" character varying NOT NULL, "name" character varying NOT NULL, "email" character varying NOT NULL, "income" numeric(10,2) NOT NULL, "password" character varying NOT NULL, "last_access" date NOT NULL DEFAULT now(), "image" bytea, "role_id" uuid NOT NULL, CONSTRAINT "UQ_230b925048540454c8b4c481e1c" UNIQUE ("cpf"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."requests_status_enum" AS ENUM('REQUESTED', 'UNDER_ANALYSIS', 'PENDING_DOCUMENTATION', 'APPROVED', 'CONTRACTED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TYPE "public"."requests_risk_enum" AS ENUM('LOW', 'MEDIUM', 'HIGH')`);
        await queryRunner.query(`CREATE TABLE "requests" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "status" "public"."requests_status_enum" NOT NULL DEFAULT 'REQUESTED', "risk" "public"."requests_risk_enum" NOT NULL DEFAULT 'LOW', "value" numeric(10,2) NOT NULL, "image" bytea, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "client_id" uuid NOT NULL, "analyst_id" uuid, "modality_id" uuid NOT NULL, CONSTRAINT "PK_0428f484e96f9e6a55955f29b5f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "modalities" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "rate" numeric(4,2), "number_of_installments" integer, CONSTRAINT "PK_4135bf3c2e5bb971c20b08bbef1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "modalities" ADD "fieldname" character varying NOT NULL DEFAULT 'modalityName'`);
        await queryRunner.query(`ALTER TABLE "status_history" ADD CONSTRAINT "FK_d292e4dc2402d0102711e12b6ae" FOREIGN KEY ("request_id") REFERENCES "requests"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "status_history" ADD CONSTRAINT "FK_bccfc94f4001464ad5f12daf9eb" FOREIGN KEY ("analyst_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_1de549e1e015a53856120e1398f" FOREIGN KEY ("request_id") REFERENCES "requests"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_4c675567d2a58f0b07cef09c13d" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "request_views" ADD CONSTRAINT "FK_c31ab5834bc64ffed747efc5fb1" FOREIGN KEY ("request_id") REFERENCES "requests"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "request_views" ADD CONSTRAINT "FK_a701b486b3add7f7e6e090e57d2" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "requests" ADD CONSTRAINT "FK_e336e481a84734861089a92a233" FOREIGN KEY ("client_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "requests" ADD CONSTRAINT "FK_a67f261bd73ad379b23bcd305d0" FOREIGN KEY ("analyst_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "requests" ADD CONSTRAINT "FK_fb5c97f6fc542173603cce44f0e" FOREIGN KEY ("modality_id") REFERENCES "modalities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);

        await queryRunner.manager
            .createQueryBuilder()
            .insert()
            .into("roles")
            .values([
                { name: "CLIENT" },
                { name: "ANALYST" },
                { name: "ADMIN" },
            ])
            .execute();

        await queryRunner.manager
            .createQueryBuilder()
            .insert()
            .into("modalities")
            .values([
                { name: "Empréstimo pessoal", rate: 4.50, numberOfInstallments: 14, fieldname: 'personalLoan' },
                { name: "Crédito consignado", rate: 2.00, numberOfInstallments: 14, fieldname: 'payrollLoan' },
                { name: "Financiamento de veículo", rate: 1.90, numberOfInstallments: 14, fieldname: 'vehicleLoan' },
                { name: "Aumento de limite do cartão de crédito", rate: null, numberOfInstallments: null, fieldname: 'raiseCardLimit' },
                { name: "Crédito com garantia de imóvel", rate: 1.50, numberOfInstallments: 14, fieldname: 'homeLoan' },
            ])
            .execute();
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "requests" DROP CONSTRAINT "FK_fb5c97f6fc542173603cce44f0e"`);
        await queryRunner.query(`ALTER TABLE "requests" DROP CONSTRAINT "FK_a67f261bd73ad379b23bcd305d0"`);
        await queryRunner.query(`ALTER TABLE "requests" DROP CONSTRAINT "FK_e336e481a84734861089a92a233"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1"`);
        await queryRunner.query(`ALTER TABLE "request_views" DROP CONSTRAINT "FK_a701b486b3add7f7e6e090e57d2"`);
        await queryRunner.query(`ALTER TABLE "request_views" DROP CONSTRAINT "FK_c31ab5834bc64ffed747efc5fb1"`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_4c675567d2a58f0b07cef09c13d"`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_1de549e1e015a53856120e1398f"`);
        await queryRunner.query(`ALTER TABLE "status_history" DROP CONSTRAINT "FK_bccfc94f4001464ad5f12daf9eb"`);
        await queryRunner.query(`ALTER TABLE "status_history" DROP CONSTRAINT "FK_d292e4dc2402d0102711e12b6ae"`);
        await queryRunner.query(`DROP TABLE "modalities"`);
        await queryRunner.query(`DROP TABLE "requests"`);
        await queryRunner.query(`DROP TYPE "public"."requests_risk_enum"`);
        await queryRunner.query(`DROP TYPE "public"."requests_status_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "request_views"`);
        await queryRunner.query(`DROP TABLE "comments"`);
        await queryRunner.query(`DROP TABLE "status_history"`);
        await queryRunner.query(`DROP TYPE "public"."status_history_newstatus_enum"`);
        await queryRunner.query(`DROP TYPE "public"."status_history_previousstatus_enum"`);
        await queryRunner.query(`DROP TABLE "roles"`);
    }

}
