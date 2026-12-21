import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { buscarLivro, GRUPOS, LIVROS, separarAcrescimos, TOTAL_CAPITULOS } from '@/lib/livros';

import { lerLivro } from './dados';

describe('livros', () => {
  test('27 livros, 260 capítulos, ids e abreviações únicos', () => {
    assert.equal(LIVROS.length, 27);
    assert.equal(TOTAL_CAPITULOS, 260);
    assert.equal(new Set(LIVROS.map((l) => l.id)).size, 27);
    assert.equal(new Set(LIVROS.map((l) => l.abreviacao)).size, 27);
  });

  test('ordem canônica começa em Mateus e termina no Apocalipse', () => {
    assert.equal(LIVROS[0].id, 'mat');
    assert.equal(LIVROS.at(-1)!.id, 'rev');
  });

  test('todo livro pertence a um grupo existente', () => {
    const grupos = new Set(GRUPOS.map((g) => g.id));
    assert.ok(LIVROS.every((l) => grupos.has(l.grupo)));
  });

  test('buscarLivro', () => {
    assert.equal(buscarLivro('3jo')?.nome, '3 João');
    assert.equal(buscarLivro('gen'), undefined);
  });

  test('o texto empacotado bate com os capítulos de cada livro', () => {
    for (const l of LIVROS) {
      const caps = lerLivro(l.id);
      assert.equal(caps.length, l.capitulos, l.id);
      assert.ok(caps.every((c) => c.length > 0 && c.every((v) => v.trim().length > 0)), l.id);
    }
  });
});

describe('separarAcrescimos', () => {
  test('texto sem colchetes', () => {
    assert.deepEqual(separarAcrescimos('No princípio'), [{ texto: 'No princípio', acrescimo: false }]);
  });

  test('colchetes no início, meio e fim', () => {
    assert.deepEqual(separarAcrescimos('[E] disse [ele] a [eles]'), [
      { texto: 'E', acrescimo: true },
      { texto: ' disse ', acrescimo: false },
      { texto: 'ele', acrescimo: true },
      { texto: ' a ', acrescimo: false },
      { texto: 'eles', acrescimo: true },
    ]);
  });

  test('colchetes vazios e texto vazio', () => {
    assert.deepEqual(separarAcrescimos('a[]b'), [
      { texto: 'a', acrescimo: false },
      { texto: '', acrescimo: true },
      { texto: 'b', acrescimo: false },
    ]);
    assert.deepEqual(separarAcrescimos(''), []);
  });

  test('todo o NT: juntar os trechos devolve o versículo sem colchetes', () => {
    for (const l of LIVROS) {
      for (const cap of lerLivro(l.id)) {
        for (const v of cap) {
          assert.equal(separarAcrescimos(v).map((t) => t.texto).join(''), v.replace(/\[([^\]]*)\]/g, '$1'));
        }
      }
    }
  });
});
