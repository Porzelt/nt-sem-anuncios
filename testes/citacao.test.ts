import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { faixaDeVersiculos, montarCitacao } from '@/lib/citacao';

describe('faixaDeVersiculos', () => {
  test('junta sequências e ordena', () => {
    assert.equal(faixaDeVersiculos([1, 2, 3, 5, 7, 8]), '1-3,5,7-8');
    assert.equal(faixaDeVersiculos([8, 7, 1, 3, 2, 5]), '1-3,5,7-8');
  });

  test('um versículo, repetidos e vazio', () => {
    assert.equal(faixaDeVersiculos([16]), '16');
    assert.equal(faixaDeVersiculos([4, 4, 5]), '4-5');
    assert.equal(faixaDeVersiculos([]), '');
  });
});

describe('montarCitacao', () => {
  const cap = ['Primeiro [versículo].', 'Segundo.', 'Terceiro.'];

  test('um versículo: sem número no corpo', () => {
    assert.equal(montarCitacao('João', 3, cap, [1]), 'Primeiro versículo.\n— João 3:1 (BLIVRE)');
  });

  test('vários: com números, em ordem e sem repetir', () => {
    assert.equal(
      montarCitacao('1 João', 4, cap, [3, 1, 3]),
      '1 Primeiro versículo. 3 Terceiro.\n— 1 João 4:1,3 (BLIVRE)',
    );
  });

  test('capítulo inteiro de um livro de 1 capítulo', () => {
    assert.equal(montarCitacao('Judas', 1, cap, [1, 2, 3]).split('\n')[1], '— Judas 1:1-3 (BLIVRE)');
  });
});
