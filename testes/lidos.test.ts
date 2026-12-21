import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';

import { alternarLido, capitulosLidos, marcarLido, todosLidos } from '@/lib/lidos';
import { diasDeLeitura } from '@/lib/ofensiva';

import Storage, { limparArmazenamento } from './falsos/kv-store';
import { chamadas, zerarChamadas } from './falsos/lembrete';

describe('capítulos lidos', () => {
  beforeEach(() => {
    limparArmazenamento();
    zerarChamadas();
    mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-21T10:00:00') });
  });
  afterEach(() => mock.timers.reset());

  test('primeira abertura: nada lido', () => {
    assert.deepEqual(todosLidos(), {});
    assert.deepEqual(capitulosLidos('mat'), []);
  });

  test('marcarLido não duplica e conta a leitura de hoje uma vez por marcação nova', () => {
    marcarLido('mat', 1);
    marcarLido('mat', 1);
    marcarLido('mat', 2);
    assert.deepEqual(capitulosLidos('mat'), [1, 2]);
    assert.deepEqual(diasDeLeitura(), ['2026-12-21']);
    assert.deepEqual(chamadas, { reagendar: 2, convidar: 2 });
  });

  test('alternarLido marca e desmarca; desmarcar não conta leitura', () => {
    assert.equal(alternarLido('phm', 1), true);
    assert.deepEqual(todosLidos(), { phm: [1] });
    assert.equal(alternarLido('phm', 1), false);
    assert.deepEqual(capitulosLidos('phm'), []);
    assert.deepEqual(chamadas, { reagendar: 1, convidar: 1 });
  });

  test('desmarcar não apaga o dia já contado na ofensiva', () => {
    alternarLido('rev', 22);
    alternarLido('rev', 22);
    assert.deepEqual(diasDeLeitura(), ['2026-12-21']);
  });

  test('livros ficam separados', () => {
    marcarLido('1jo', 1);
    marcarLido('2jo', 1);
    assert.deepEqual(todosLidos(), { '1jo': [1], '2jo': [1] });
  });

  test('dado corrompido vira "nada lido" e é regravado ao marcar', () => {
    Storage.setItemSync('lidos', 'não é json');
    assert.deepEqual(todosLidos(), {});
    marcarLido('mat', 5);
    assert.deepEqual(todosLidos(), { mat: [5] });
  });
});
