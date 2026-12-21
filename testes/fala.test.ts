import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { diaPorExtenso, referenciaFalada } from '@/lib/fala';
import { tamanhoNumero } from '@/lib/letra';

describe('textos para o leitor de tela', () => {
  test('dia por extenso', () => {
    assert.equal(diaPorExtenso('2026-12-21'), '21 de dezembro');
    assert.equal(diaPorExtenso('2027-01-01'), '1º de janeiro');
    assert.equal(diaPorExtenso('2027-03-09'), '9 de março');
  });
  test('referência falada', () => {
    assert.equal(referenciaFalada('Mateus', 5, 3), 'Mateus, capítulo 5, versículo 3');
    assert.equal(referenciaFalada('João', 14, 1, 3), 'João, capítulo 14, versículos 1 a 3');
  });
});

test('número do versículo acompanha a letra (tabela da especificação)', () => {
  const esperado = { 14: 12, 16: 12, 19: 13, 22: 15, 24: 17, 28: 20, 32: 22 };
  for (const [fonte, numero] of Object.entries(esperado)) assert.equal(tamanhoNumero(Number(fonte)), numero, fonte);
});
