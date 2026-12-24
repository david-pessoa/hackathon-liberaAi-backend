import { createHash } from 'node:crypto';

export function isUUID(id: string) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(id)) return true;
  else return false;
}

export function isEmpty(list: any[] | null) {
  // retorna null se a lista está vazia e a própria lista caso contrário

  if (list == null) return null;
  else if (list.length == 0) return null;
  else return list;
}

export function hasItems(list: any[]) {
  // retorna false para lista vazia e true caso contrário
  if (list.length == 0) return false;
  else return true;
}

export function getFileHash(buffer: Buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

export function priceTable(pv: number, i: number, n: number) {
  const result =  pv * i / (1 - Math.pow(1 + i, -n))
  return Number(result.toFixed(2))
}
