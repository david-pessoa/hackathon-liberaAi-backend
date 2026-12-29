import { MigrationInterface, QueryRunner } from 'typeorm';

const documentTypes = [
  { fieldName: 'identityDocument', name: 'Documento de identidade' },
  { fieldName: 'lastProofOfIncome', name: 'Último comprovante de renda' },
  { fieldName: 'penultimateProofOfIncome', name: 'Penúltimo comprovante de renda' },
  { fieldName: 'thirdToLastProofOfIncome', name: 'Antepenúltimo comprovante de renda' },
  { fieldName: 'proofOfAddress', name: 'Comprovante de residência' },
  { fieldName: 'bankStatement', name: 'Extrato bancário' },
  {
    fieldName: 'authorizationForEnrollment',
    name: 'Autorização expressa para contratação e desconto no benefício',
  },
  {
    fieldName: 'vehiclePurchaseProposalOrPriceQuote',
    name: 'Proposta de compra ou orçamento do veículo',
  },
  { fieldName: 'vehicleDocument', name: 'Documento do Veículo' },
  { fieldName: 'upToDatePropertyRegistrationRecord', name: 'Matrícula atualizada do imóvel' },
  { fieldName: 'currentIPTUPayment', name: 'Carnê ou espelho do IPTU do exercício vigente' },
] as const;

type DocumentField = typeof documentTypes[number]['fieldName'];

const modalities: {
  fieldname: string;
  name: string;
  rate: number | null;
  installments: number | null;
  documents: DocumentField[];
}[] = [
  {
    fieldname: 'personalLoan',
    name: 'Empréstimo pessoal',
    rate: 4.5,
    installments: 14,
    documents: [
      'identityDocument', 'lastProofOfIncome', 'penultimateProofOfIncome',
      'thirdToLastProofOfIncome', 'proofOfAddress',
    ],
  },
  {
    fieldname: 'payrollLoan',
    name: 'Crédito consignado',
    rate: 2,
    installments: 14,
    documents: [
      'identityDocument', 'lastProofOfIncome', 'bankStatement', 'authorizationForEnrollment',
    ],
  },
  {
    fieldname: 'vehicleLoan',
    name: 'Financiamento de veículo',
    rate: 1.9,
    installments: 14,
    documents: [
      'identityDocument', 'vehiclePurchaseProposalOrPriceQuote', 'vehicleDocument',
      'proofOfAddress', 'lastProofOfIncome',
    ],
  },
  {
    fieldname: 'raiseCardLimit',
    name: 'Aumento de limite do cartão de crédito',
    rate: null,
    installments: null,
    documents: [
      'identityDocument', 'lastProofOfIncome', 'penultimateProofOfIncome',
      'thirdToLastProofOfIncome',
    ],
  },
  {
    fieldname: 'homeLoan',
    name: 'Crédito com garantia de imóvel',
    rate: 1.5,
    installments: 14,
    documents: [
      'identityDocument', 'proofOfAddress', 'lastProofOfIncome',
      'upToDatePropertyRegistrationRecord', 'currentIPTUPayment',
    ],
  },
];

export class SeedModalityDocuments1798537795396 implements MigrationInterface {
  name = 'SeedModalityDocuments1798537795396';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const documentIds = new Map<DocumentField, string>();

    // Match legacy rows by name so their IDs and existing documents are preserved.
    for (const documentType of documentTypes) {
      const existing: { id: string }[] = await queryRunner.query(
        `SELECT "id" FROM "document_types"
         WHERE "fieldName" = $1 OR LOWER(TRIM("name")) = LOWER($2)`,
        [documentType.fieldName, documentType.name]
      );

      if (existing.length > 1) {
        throw new Error(`Tipos de documento duplicados para ${documentType.fieldName}. Revise os cadastros antes de continuar.`);
      }

      let id = existing[0]?.id;
      if (id) {
        await queryRunner.query(
          `UPDATE "document_types" SET "fieldName" = $1 WHERE "id" = $2`,
          [documentType.fieldName, id]
        );
      } else {
        const [created]: { id: string }[] = await queryRunner.query(
          `INSERT INTO "document_types" ("name", "fieldName") VALUES ($1, $2) RETURNING "id"`,
          [documentType.name, documentType.fieldName]
        );
        id = created.id;
      }
      documentIds.set(documentType.fieldName, id);
    }

    for (const modality of modalities) {
      const existing: { id: string }[] = await queryRunner.query(
        `SELECT "id" FROM "modalities"
         WHERE "fieldname" = $1 OR LOWER(TRIM("name")) = LOWER($2)`,
        [modality.fieldname, modality.name]
      );

      if (existing.length > 1) {
        throw new Error(`Modalidades duplicadas para ${modality.fieldname}. Revise os cadastros antes de continuar.`);
      }

      let id = existing[0]?.id;
      if (id) {
        await queryRunner.query(
          `UPDATE "modalities" SET "fieldname" = $1 WHERE "id" = $2`,
          [modality.fieldname, id]
        );
      } else {
        const [created]: { id: string }[] = await queryRunner.query(
          `INSERT INTO "modalities" ("name", "fieldname", "rate", "number_of_installments")
           VALUES ($1, $2, $3, $4) RETURNING "id"`,
          [modality.name, modality.fieldname, modality.rate, modality.installments]
        );
        id = created.id;
      }

      for (const fieldName of modality.documents) {
        await queryRunner.query(
          `INSERT INTO "modality_document_type" ("modalitiesId", "documentTypesId")
           VALUES ($1, $2) ON CONFLICT ("modalitiesId", "documentTypesId") DO NOTHING`,
          [id, documentIds.get(fieldName)]
        );
      }
    }
  }

  public async down(): Promise<void> {
    // A rollback cannot distinguish seeded records from records already in use.
    throw new Error('Esta migration de dados exige reversão manual para preservar os documentos e vínculos existentes.');
  }
}
