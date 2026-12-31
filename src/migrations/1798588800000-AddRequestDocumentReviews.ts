import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRequestDocumentReviews1798588800000 implements MigrationInterface {
  name = 'AddRequestDocumentReviews1798588800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TYPE "document_review_status" AS ENUM ('APPROVED', 'REJECTED')`);
    await queryRunner.query(`
      CREATE TABLE "request_document_review" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "request_id" uuid NOT NULL,
        "document_id" uuid NOT NULL,
        "status" "document_review_status" NOT NULL,
        "observation" text,
        "file_hash" varchar(64) NOT NULL,
        "reviewed_by" uuid NOT NULL,
        "reviewed_at" timestamptz NOT NULL,
        CONSTRAINT "PK_request_document_review" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_request_document_review" UNIQUE ("request_id", "document_id"),
        CONSTRAINT "FK_review_request" FOREIGN KEY ("request_id") REFERENCES "requests"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_review_document" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_review_user" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id")
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "request_document_review"`);
    await queryRunner.query(`DROP TYPE "document_review_status"`);
  }
}
