import assert from 'node:assert/strict';
import { before, describe, test } from 'node:test';

import { buscar, MINIMO_CARACTERES, montarIndice, normalizar, semColchetes, type Versiculo } from '@/lib/busca';

import { lerNT } from './dados';

describe('normalizar', () => {
  test('tira acentos e maiúsculas, mantendo o comprimento', () => {
    for (const [de, para] of [
      ['Ação', 'acao'],
      ['ÉDEN', 'eden'],
      ['coração', 'coracao'],
      ['“Pão”', '“pao”'],
    ]) {
      assert.equal(normalizar(de), para);
      assert.equal(normalizar(de).length, de.length);
    }
  });

  test('semColchetes remove só os colchetes', () => {
    assert.equal(semColchetes('Deus [é] amor [e] luz'), 'Deus é amor e luz');
    assert.equal(semColchetes('sem colchetes'), 'sem colchetes');
  });
});

describe('busca no NT inteiro', () => {
  let indice: Versiculo[];
  before(() => {
    indice = montarIndice(lerNT());
  });

  test('índice com os 7957 versículos, sem colchetes', () => {
    assert.equal(indice.length, 7957);
    assert.ok(indice.every((v) => !/[[\]]/.test(v.texto)));
  });

  test('normalização preserva o comprimento em todos os versículos (destaque no lugar certo)', () => {
    const errados = indice.filter((v) => v.normalizado.length !== v.texto.length);
    assert.deepEqual(errados.map((v) => `${v.livro} ${v.capitulo}:${v.versiculo}`), []);
  });

  test('consulta curta demais não busca', () => {
    assert.equal(MINIMO_CARACTERES, 2);
    assert.deepEqual(buscar(indice, ''), { total: 0, resultados: [] });
    assert.deepEqual(buscar(indice, '  a  '), { total: 0, resultados: [] });
  });

  test('"Jesus chorou" acha João 11:35 com a frase destacada', () => {
    const { total, resultados } = buscar(indice, 'jesus   CHOROU');
    assert.ok(total >= 1);
    const [r] = resultados;
    assert.deepEqual([r.livro, r.capitulo, r.versiculo], ['joh', 11, 35]);
    assert.deepEqual(r.trechos, [[0, 'Jesus chorou'.length]]);
    assert.equal(r.texto.slice(...r.trechos[0]), 'Jesus chorou');
  });

  test('acentos e maiúsculas não importam', () => {
    assert.equal(buscar(indice, 'graça').total, buscar(indice, 'GRACA').total);
    assert.ok(buscar(indice, 'graca').total > 0);
  });

  test('frase exata vem antes; o resto segue a ordem canônica', () => {
    const { resultados } = buscar(indice, 'vida eterna', 10000);
    const exatos = resultados.filter((r) => r.normalizado.includes('vida eterna'));
    assert.ok(exatos.length > 0);
    assert.deepEqual(resultados.slice(0, exatos.length), exatos);
    const ordem = (v: Versiculo) => indice.indexOf(indice.find((i) => i.livro === v.livro && i.capitulo === v.capitulo && i.versiculo === v.versiculo)!);
    const resto = resultados.slice(exatos.length).map(ordem);
    assert.deepEqual(resto, [...resto].sort((a, b) => a - b));
  });

  test('todas as palavras precisam estar no versículo, em qualquer ordem', () => {
    const { resultados } = buscar(indice, 'eterna vida amou');
    assert.ok(resultados.some((r) => r.livro === 'joh' && r.capitulo === 3 && r.versiculo === 16));
    assert.ok(resultados.every((r) => ['eterna', 'vida', 'amou'].every((p) => r.normalizado.includes(p))));
  });

  test('palavra inexistente: zero resultados', () => {
    assert.deepEqual(buscar(indice, 'xyzzy'), { total: 0, resultados: [] });
  });

  test('limite corta os resultados, mas o total é o real', () => {
    const r = buscar(indice, 'deus', 5);
    assert.equal(r.resultados.length, 5);
    assert.ok(r.total > 5);
    assert.equal(buscar(indice, 'deus').resultados.length, Math.min(300, r.total));
  });
});

describe('trechos destacados', () => {
  const indice = montarIndice([{ id: 'tst', capitulos: [['Amor amor; amoroso [é] o Amor'], ['aaaa']] }]);

  test('todas as ocorrências, em ordem', () => {
    const [r] = buscar(indice, 'amor').resultados;
    assert.equal(r.texto, 'Amor amor; amoroso é o Amor');
    assert.deepEqual(r.trechos.map(([a, b]) => r.texto.slice(a, b)), ['Amor', 'amor', 'amor', 'Amor']);
  });

  test('trechos sobrepostos são unidos', () => {
    const [r] = buscar(indice, 'aa aaa').resultados;
    assert.deepEqual(r.trechos, [[0, 4]]);
  });

  test('palavra repetida na consulta não duplica', () => {
    assert.deepEqual(buscar(indice, 'amor amor').resultados[0].trechos, buscar(indice, 'amor').resultados[0].trechos);
  });
});
