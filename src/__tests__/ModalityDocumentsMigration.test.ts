import { QueryRunner } from 'typeorm';
import { SeedModalityDocuments1798537795396 } from '../migrations/1798537795396-SeedModalityDocuments';

const expectedDocuments = {
  personalLoan: [
    'identityDocument', 'lastProofOfIncome', 'penultimateProofOfIncome',
    'thirdToLastProofOfIncome', 'proofOfAddress',
  ],
  payrollLoan: [
    'identityDocument', 'lastProofOfIncome', 'bankStatement', 'authorizationForEnrollment',
  ],
  vehicleLoan: [
    'identityDocument', 'vehiclePurchaseProposalOrPriceQuote', 'vehicleDocument',
    'proofOfAddress', 'lastProofOfIncome',
  ],
  raiseCardLimit: [
    'identityDocument', 'lastProofOfIncome', 'penultimateProofOfIncome', 'thirdToLastProofOfIncome',
  ],
  homeLoan: [
    'identityDocument', 'proofOfAddress', 'lastProofOfIncome',
    'upToDatePropertyRegistrationRecord', 'currentIPTUPayment',
  ],
};

const query = jest.fn();
const queryRunner = { query } as unknown as QueryRunner;
const migration = new SeedModalityDocuments1798537795396();

beforeEach(() => {
  query.mockReset();
  query.mockImplementation(async (sql: string, parameters: string[]) => {
    if (sql.startsWith('INSERT INTO "document_types"')) {
      return [{ id: `document-${parameters[1]}` }];
    }
    if (sql.startsWith('INSERT INTO "modalities"')) {
      return [{ id: `modality-${parameters[1]}` }];
    }
    return [];
  });
});

describe('Modality documents migration', () => {
  it('cadastra os onze tipos e os documentos das cinco modalidades', async () => {
    await migration.up(queryRunner);

    const documentInserts = query.mock.calls.filter(([sql]) => sql.startsWith('INSERT INTO "document_types"'));
    const modalityInserts = query.mock.calls.filter(([sql]) => sql.startsWith('INSERT INTO "modalities"'));
    const links = query.mock.calls.filter(([sql]) => sql.startsWith('INSERT INTO "modality_document_type"'));

    expect(documentInserts).toHaveLength(11);
    expect(modalityInserts).toHaveLength(5);
    expect(links.map(([, parameters]) => parameters)).toEqual(
      Object.entries(expectedDocuments).flatMap(([modality, fields]) =>
        fields.map(field => [`modality-${modality}`, `document-${field}`])
      )
    );
    expect(links.every(([sql]) => sql.includes('ON CONFLICT'))).toBe(true);
  });

  it('reutiliza IDs existentes sem alterar taxas, parcelas ou excluir registros', async () => {
    query.mockImplementation(async (sql: string, parameters: string[]) => {
      if (sql.startsWith('SELECT')) return [{ id: `existing-${parameters[0]}` }];
      return [];
    });

    await migration.up(queryRunner);

    const statements: string[] = query.mock.calls.map(([sql]) => sql);
    expect(statements.some(sql => sql.startsWith('INSERT INTO "document_types"'))).toBe(false);
    expect(statements.some(sql => sql.startsWith('INSERT INTO "modalities"'))).toBe(false);
    expect(statements.some(sql => /DELETE|DROP|TRUNCATE/.test(sql))).toBe(false);
    const updates = query.mock.calls.filter(([sql]) => sql.startsWith('UPDATE "modalities"'));
    expect(updates).toHaveLength(5);
    expect(updates.every(([sql]) => !sql.includes('rate') && !sql.includes('number_of_installments'))).toBe(true);
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO "modality_document_type"'),
      ['existing-homeLoan', 'existing-currentIPTUPayment']
    );
  });

  it('interrompe a migration quando um tipo de documento tem correspondencia ambigua', async () => {
    query.mockResolvedValueOnce([{ id: 'first' }, { id: 'second' }]);

    await expect(migration.up(queryRunner)).rejects.toThrow('Tipos de documento duplicados');
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('interrompe a migration quando uma modalidade tem correspondencia ambigua', async () => {
    query.mockImplementation(async (sql: string, parameters: string[]) => {
      if (sql.startsWith('SELECT "id" FROM "modalities"')) return [{ id: 'first' }, { id: 'second' }];
      if (sql.startsWith('SELECT')) return [{ id: `document-${parameters[0]}` }];
      return [];
    });

    await expect(migration.up(queryRunner)).rejects.toThrow('Modalidades duplicadas');
    expect(query.mock.calls.some(([sql]) => sql.startsWith('INSERT INTO "modality_document_type"'))).toBe(false);
  });

  it('nao remove dados existentes em uma reversao automatica', async () => {
    await expect(migration.down()).rejects.toThrow('manual');
    expect(query).not.toHaveBeenCalled();
  });
});
