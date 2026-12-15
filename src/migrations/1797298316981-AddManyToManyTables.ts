import { MigrationInterface, QueryRunner } from "typeorm";

export class AddManyToManyTables1797298316981 implements MigrationInterface {
    name = 'AddManyToManyTables1797298316981'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "request_document" ("requestsId" uuid NOT NULL, "documentsId" uuid NOT NULL, CONSTRAINT "PK_2142f179de755c37faec7973525" PRIMARY KEY ("requestsId", "documentsId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_ddf42ca9a6e212d0a3e79ed96d" ON "request_document" ("requestsId") `);
        await queryRunner.query(`CREATE INDEX "IDX_7d2de4a20a398425cb196242e2" ON "request_document" ("documentsId") `);
        await queryRunner.query(`CREATE TABLE "modality_document_type" ("modalitiesId" uuid NOT NULL, "documentTypesId" uuid NOT NULL, CONSTRAINT "PK_9a0d466cf982671c61ab323e5ac" PRIMARY KEY ("modalitiesId", "documentTypesId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_4b40c73d4c0d2572211c5c0d07" ON "modality_document_type" ("modalitiesId") `);
        await queryRunner.query(`CREATE INDEX "IDX_4aa70945e6999dd939c9fd12f9" ON "modality_document_type" ("documentTypesId") `);
        await queryRunner.query(`ALTER TABLE "request_document" ADD CONSTRAINT "FK_ddf42ca9a6e212d0a3e79ed96d4" FOREIGN KEY ("requestsId") REFERENCES "requests"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "request_document" ADD CONSTRAINT "FK_7d2de4a20a398425cb196242e29" FOREIGN KEY ("documentsId") REFERENCES "documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "modality_document_type" ADD CONSTRAINT "FK_4b40c73d4c0d2572211c5c0d07d" FOREIGN KEY ("modalitiesId") REFERENCES "modalities"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "modality_document_type" ADD CONSTRAINT "FK_4aa70945e6999dd939c9fd12f94" FOREIGN KEY ("documentTypesId") REFERENCES "document_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "modality_document_type" DROP CONSTRAINT "FK_4aa70945e6999dd939c9fd12f94"`);
        await queryRunner.query(`ALTER TABLE "modality_document_type" DROP CONSTRAINT "FK_4b40c73d4c0d2572211c5c0d07d"`);
        await queryRunner.query(`ALTER TABLE "request_document" DROP CONSTRAINT "FK_7d2de4a20a398425cb196242e29"`);
        await queryRunner.query(`ALTER TABLE "request_document" DROP CONSTRAINT "FK_ddf42ca9a6e212d0a3e79ed96d4"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4aa70945e6999dd939c9fd12f9"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4b40c73d4c0d2572211c5c0d07"`);
        await queryRunner.query(`DROP TABLE "modality_document_type"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7d2de4a20a398425cb196242e2"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ddf42ca9a6e212d0a3e79ed96d"`);
        await queryRunner.query(`DROP TABLE "request_document"`);
    }

}
