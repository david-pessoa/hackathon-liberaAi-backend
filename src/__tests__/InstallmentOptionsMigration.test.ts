import { QueryRunner } from 'typeorm';
import { AddInstallmentOptions1798675200000 } from '../migrations/1798675200000-AddInstallmentOptions';

describe('AddInstallmentOptions migration', () => {
  it('configura os prazos das modalidades existentes sem preencher solicitações antigas', async () => {
    const query = jest.fn().mockResolvedValue([]);
    const runner = { query } as unknown as QueryRunner;

    await new AddInstallmentOptions1798675200000().up(runner);

    expect(query).toHaveBeenCalledWith('ALTER TABLE "requests" ADD "installments" integer');
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('WHERE "fieldname" = $3 AND "number_of_installments" = 14'),
      [[24, 36, 60, 120, 180, 240], 240, 'homeLoan']
    );
    expect(query.mock.calls.some(([sql]) => sql.includes('UPDATE "requests"'))).toBe(false);
  });
});
