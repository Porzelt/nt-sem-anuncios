import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { LIVROS } from '@/lib/livros';
import { ajustarPosicaoAoAlternar, capituloSeguinte, lerPosicao, salvarPosicao } from '@/lib/posicao';

import Storage, { limparArmazenamento } from './falsos/kv-store';

describe('capituloSeguinte', () => {
  test('dentro do mesmo livro', () => {
    assert.deepEqual(capituloSeguinte('mat', 1), { livro: 'mat', capitulo: 2 });
  });

  test('último capítulo passa para o próximo livro', () => {
    assert.deepEqual(capituloSeguinte('mat', 28), { livro: 'mar', capitulo: 1 });
    assert.deepEqual(capituloSeguinte('act', 28), { livro: 'rom', capitulo: 1 });
  });

  test('livros de 1 capítulo (Filemom, 2 e 3 João, Judas)', () => {
    assert.deepEqual(capituloSeguinte('phm', 1), { livro: 'heb', capitulo: 1 });
    assert.deepEqual(capituloSeguinte('2jo', 1), { livro: '3jo', capitulo: 1 });
    assert.deepEqual(capituloSeguinte('3jo', 1), { livro: 'jud', capitulo: 1 });
    assert.deepEqual(capituloSeguinte('jud', 1), { livro: 'rev', capitulo: 1 });
  });

  test('último capítulo do Apocalipse: fim do NT', () => {
    assert.deepEqual(capituloSeguinte('rev', 21), { livro: 'rev', capitulo: 22 });
    assert.equal(capituloSeguinte('rev', 22), null);
  });

  test('percorre o NT inteiro: 260 capítulos, um a um', () => {
    let p: { livro: string; capitulo: number } | null = { livro: 'mat', capitulo: 1 };
    let n = 0;
    while (p) {
      n++;
      p = capituloSeguinte(p.livro, p.capitulo);
    }
    assert.equal(n, LIVROS.reduce((s, l) => s + l.capitulos, 0));
  });
});

describe('posição guardada', () => {
  beforeEach(() => limparArmazenamento());

  test('primeira abertura: sem posição', () => {
    assert.equal(lerPosicao(), null);
  });

  test('salva e lê', () => {
    salvarPosicao({ livro: 'joh', capitulo: 3 });
    assert.deepEqual(lerPosicao(), { livro: 'joh', capitulo: 3 });
  });

  test('dado corrompido ou inválido vira "sem posição" (não derruba o app)', () => {
    for (const bruto of ['{', 'null', '{"livro":"xyz","capitulo":1}', '{"livro":"rev","capitulo":23}', '{"livro":"mat","capitulo":0}']) {
      Storage.setItemSync('posicao', bruto);
      assert.equal(lerPosicao(), null, bruto);
    }
  });
});

describe('ajustarPosicaoAoAlternar', () => {
  beforeEach(() => limparArmazenamento());

  test('desmarcar sem posição salva o capítulo desmarcado', () => {
    ajustarPosicaoAoAlternar('rom', 5, false);
    assert.deepEqual(lerPosicao(), { livro: 'rom', capitulo: 5 });
  });

  test('desmarcar capítulo anterior no mesmo livro volta a posição', () => {
    salvarPosicao({ livro: 'rom', capitulo: 8 });
    ajustarPosicaoAoAlternar('rom', 3, false);
    assert.deepEqual(lerPosicao(), { livro: 'rom', capitulo: 3 });
  });

  test('desmarcar capítulo posterior ou de outro livro não mexe', () => {
    salvarPosicao({ livro: 'rom', capitulo: 8 });
    ajustarPosicaoAoAlternar('rom', 10, false);
    ajustarPosicaoAoAlternar('mat', 1, false);
    assert.deepEqual(lerPosicao(), { livro: 'rom', capitulo: 8 });
  });

  test('marcar o capítulo da posição avança (inclusive para o próximo livro)', () => {
    salvarPosicao({ livro: 'rom', capitulo: 16 });
    ajustarPosicaoAoAlternar('rom', 16, true);
    assert.deepEqual(lerPosicao(), { livro: '1co', capitulo: 1 });
  });

  test('marcar outro capítulo não mexe; sem posição continua sem', () => {
    salvarPosicao({ livro: 'rom', capitulo: 8 });
    ajustarPosicaoAoAlternar('rom', 9, true);
    assert.deepEqual(lerPosicao(), { livro: 'rom', capitulo: 8 });
    limparArmazenamento();
    ajustarPosicaoAoAlternar('rom', 9, true);
    assert.equal(lerPosicao(), null);
  });

  test('marcar Apocalipse 22 na posição mantém a posição (fim do NT)', () => {
    salvarPosicao({ livro: 'rev', capitulo: 22 });
    ajustarPosicaoAoAlternar('rev', 22, true);
    assert.deepEqual(lerPosicao(), { livro: 'rev', capitulo: 22 });
  });
});
