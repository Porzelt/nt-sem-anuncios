import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import {
  adiarPedido,
  devePedirAoVoltar,
  pedirAvaliacao,
  podePedirAvaliacao,
  registrarUso,
} from '@/lib/avaliacao';
import { dataLocal } from '@/lib/ofensiva';

import Storage, { limparArmazenamento } from './falsos/kv-store';
import { chamadas, definirDisponivel, definirFalha } from './falsos/store-review';

/** Dia n a partir de 01/01/2027 (dia 0). */
const dia = (n: number) => dataLocal(new Date(2027, 0, 1 + n));

/** Um dia de uso completo: abre capítulo, volta ao início e, se couber, pede. */
async function usar(n: number): Promise<boolean> {
  registrarUso(dia(n));
  const pedir = devePedirAoVoltar(false, dia(n));
  if (pedir) await pedirAvaliacao(dia(n));
  return pedir;
}

async function diasComPedido(dias: number[]): Promise<number[]> {
  const pedidos: number[] = [];
  for (const n of dias) if (await usar(n)) pedidos.push(n);
  return pedidos;
}

const seguidos = (total: number) => Array.from({ length: total }, (_, i) => i);

describe('pedido de avaliação', () => {
  beforeEach(() => {
    limparArmazenamento();
    devePedirAoVoltar(true); // zera o estado em memória
    chamadas.requestReview = 0;
    definirDisponivel(true);
    definirFalha(false);
  });

  test('uso diário por 3 anos: 3º dia e depois a cada 60 dias, no máximo 3 pedidos', async () => {
    assert.deepEqual(await diasComPedido(seguidos(1095)), [2, 62, 122]);
    assert.equal(chamadas.requestReview, 3);
  });

  test('leitor de domingo, que nunca tem dias seguidos, também é convidado', async () => {
    const domingos = seguidos(52).map((s) => s * 7);
    // 3º domingo; 60 dias depois (12º domingo, já com 10 dias de uso); 30º domingo.
    assert.deepEqual(await diasComPedido(domingos), [14, 77, 203]);
  });

  test('vários capítulos no mesmo dia contam um dia só', async () => {
    for (let i = 0; i < 10; i++) assert.equal(await usar(0), false);
    assert.equal(podePedirAvaliacao(dia(0)), false);
  });

  test('nunca ao abrir o app: precisa ter vindo da leitura, uma vez por volta', async () => {
    await diasComPedido([0, 1]);
    assert.equal(devePedirAoVoltar(false, dia(2)), false);
    registrarUso(dia(2));
    assert.equal(devePedirAoVoltar(false, dia(2)), true);
    assert.equal(devePedirAoVoltar(false, dia(2)), false);
  });

  test('comemoração de marco ou convite do lembrete adia para a próxima volta', async () => {
    await diasComPedido([0, 1]);
    registrarUso(dia(2));
    assert.equal(devePedirAoVoltar(true, dia(2)), false);
    registrarUso(dia(2));
    adiarPedido();
    assert.equal(devePedirAoVoltar(false, dia(2)), false);
    registrarUso(dia(2));
    assert.equal(devePedirAoVoltar(false, dia(2)), true);
  });

  test('se a janela falhar, não conta e tenta em outro dia', async () => {
    definirFalha(true);
    assert.deepEqual(await diasComPedido([0, 1, 2]), [2]);
    assert.equal(await usar(2), false); // não insiste no mesmo dia
    definirFalha(false);
    assert.equal(await usar(3), true);
    assert.equal(await usar(4), false);
  });

  test('sem Play Store não chama a janela nem conta o pedido', async () => {
    definirDisponivel(false);
    await diasComPedido([0, 1, 2]);
    assert.equal(chamadas.requestReview, 0);
    definirDisponivel(true);
    assert.equal(await usar(3), true);
  });

  test('atualização da 1.4 sem pedido feito: os dias de leitura guardados contam', async () => {
    Storage.setItemSync('diasLeitura', JSON.stringify([dia(0), dia(5), dia(9)]));
    assert.equal(await usar(9), true);
  });

  test('atualização da 1.4 com pedido feito: espera 60 dias a partir da atualização', async () => {
    Storage.setItemSync('diasLeitura', JSON.stringify(seguidos(20).map(dia)));
    Storage.setItemSync('pedidosAvaliacao', '1');
    assert.deepEqual(await diasComPedido([20, 21, 79, 80]), [80]);
  });

  test('atualização da 1.4 com os 3 pedidos feitos: não pede mais', async () => {
    Storage.setItemSync('pedidosAvaliacao', '3');
    assert.deepEqual(await diasComPedido(seguidos(200)), []);
  });

  test('dado corrompido não derruba o app', async () => {
    Storage.setItemSync('diasDeUso', '{x');
    assert.deepEqual(await diasComPedido([0, 1, 2]), [2]);
    Storage.setItemSync('diasDeUso', '5');
    assert.doesNotThrow(() => registrarUso(dia(3)));
  });
});
