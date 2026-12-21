// Lê o texto empacotado (assets/texto/<id>.json) direto do disco, sem o
// require do Metro usado por src/lib/texto.ts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { LIVROS } from '@/lib/livros';

const pasta = join(import.meta.dirname, '..', 'assets', 'texto');

export function lerLivro(id: string): string[][] {
  return JSON.parse(readFileSync(join(pasta, `${id}.json`), 'utf8')) as string[][];
}

export function lerNT() {
  return LIVROS.map((l) => ({ id: l.id, capitulos: lerLivro(l.id) }));
}
