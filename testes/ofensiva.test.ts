import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';

import {
  calcularOfensiva,
  calendarioRecente,
  dataLocal,
  diasDeLeitura,
  lerOfensiva,
  MARCOS,
  marcoDe,
  marcoParaCelebrar,
  proximoMarco,
  registrarLeituraHoje,
} from '@/lib/ofensiva';

import { limparArmazenamento } from './falsos/kv-store';

/** Dias consecutivos terminando em `fim` (inclusive), do mais antigo ao mais novo. */
function diasAte(fim: string, quantidade: number): string[] {
  const [a, m, d] = fim.split('-').map(Number);
  return Array.from({ length: quantidade }, (_, i) => dataLocal(new Date(a, m - 1, d - quantidade + 1 + i)));
}

/** Dias a partir de um padrão ('L' = leu, '.' = não leu) que termina em `fim`. */
function padrao(fim: string, p: string): string[] {
  return diasAte(fim, p.length).filter((_, i) => p[i] === 'L');
}

/** Roda `f` num fuso específico (o Node relê process.env.TZ na hora). */
function noFuso(tz: string, f: () => void) {
  const anterior = process.env.TZ;
  process.env.TZ = tz;
  try {
    f();
  } finally {
    if (anterior === undefined) delete process.env.TZ;
    else process.env.TZ = anterior;
  }
}

describe('dataLocal', () => {
  test('formata com zeros à esquerda', () => {
    assert.equal(dataLocal(new Date(2026, 0, 5)), '2026-01-05');
    assert.equal(dataLocal(new Date(2026, 11, 31)), '2026-12-31');
  });

  test('usa o fuso do aparelho, não UTC (23h30 em Brasília ainda é o mesmo dia)', () => {
    noFuso('America/Sao_Paulo', () => {
      assert.equal(dataLocal(new Date('2026-12-21T02:30:00Z')), '2026-12-20');
      assert.equal(dataLocal(new Date('2026-12-21T03:00:00Z')), '2026-12-21');
    });
  });
});

describe('calcularOfensiva', () => {
  const hoje = '2026-12-21';

  test('primeira abertura: nunca leu', () => {
    assert.deepEqual(calcularOfensiva([], hoje), { atual: 0, leuHoje: false, jaLeu: false });
  });

  test('primeiro capítulo lido hoje', () => {
    assert.deepEqual(calcularOfensiva([hoje], hoje), { atual: 1, leuHoje: true, jaLeu: true });
  });

  test('hoje ainda sem leitura não quebra a sequência', () => {
    assert.deepEqual(calcularOfensiva(diasAte('2026-12-20', 5), hoje), { atual: 5, leuHoje: false, jaLeu: true });
  });

  test('dias seguidos atravessando virada de mês, de ano e 29/02', () => {
    assert.equal(calcularOfensiva(diasAte('2027-01-02', 10), '2027-01-02').atual, 10);
    assert.deepEqual(diasAte('2028-03-01', 3), ['2028-02-28', '2028-02-29', '2028-03-01']);
    assert.equal(calcularOfensiva(diasAte('2028-03-01', 3), '2028-03-01').atual, 3);
  });

  test('um dia perdido vira folga e não conta como dia', () => {
    assert.equal(calcularOfensiva(padrao(hoje, 'LLL.LL'), hoje).atual, 5);
  });

  test('ontem perdido e hoje ainda sem leitura: ontem é folga', () => {
    const o = calcularOfensiva(padrao('2026-12-19', 'LLLL'), hoje);
    assert.equal(o.atual, 4);
    assert.equal(o.leuHoje, false);
  });

  test('dois dias seguidos perdidos quebram a ofensiva', () => {
    assert.equal(calcularOfensiva(padrao(hoje, 'LLLL..L'), hoje).atual, 1);
    // Anteontem foi o último dia lido e hoje ainda não leu: zerou, mas já leu.
    assert.deepEqual(calcularOfensiva(padrao('2026-12-18', 'LLLL'), hoje), { atual: 0, leuHoje: false, jaLeu: true });
  });

  test('uma folga por semana: 6 dias lidos entre duas folgas mantêm', () => {
    assert.equal(calcularOfensiva(padrao(hoje, 'LL.LLLLLL.LL'), hoje).atual, 10);
  });

  test('duas folgas com só 5 dias lidos entre elas: quebra na mais antiga', () => {
    assert.equal(calcularOfensiva(padrao(hoje, 'LLL.LLLLL.LL'), hoje).atual, 7);
  });

  test('a sequência não começa com uma folga', () => {
    assert.equal(calcularOfensiva(padrao(hoje, '.L'), hoje).atual, 1);
  });

  test('dias duplicados ou fora de ordem não mudam o resultado', () => {
    const dias = diasAte(hoje, 4);
    assert.equal(calcularOfensiva([...dias, ...dias].reverse(), hoje).atual, 4);
  });

  test('dias no futuro (relógio adiantado antes) não contam', () => {
    assert.equal(calcularOfensiva(['2026-12-25', hoje], hoje).atual, 1);
  });

  test('horário de verão com meia-noite inexistente (São Paulo, 04/11/2018)', () => {
    noFuso('America/Sao_Paulo', () => {
      const dias = diasAte('2018-11-06', 5);
      assert.deepEqual(dias, ['2018-11-02', '2018-11-03', '2018-11-04', '2018-11-05', '2018-11-06']);
      assert.equal(calcularOfensiva(dias, '2018-11-06').atual, 5);
      assert.equal(calcularOfensiva(diasAte('2019-02-18', 5), '2019-02-18').atual, 5);
    });
  });

  test('histórico de 1000 dias chega ao marco de 1000', () => {
    assert.equal(calcularOfensiva(diasAte(hoje, 1000), hoje).atual, 1000);
  });
});

describe('marcos', () => {
  test('em ordem crescente e sem repetição', () => {
    const dias = MARCOS.map((m) => m.dias);
    assert.deepEqual(dias, [...new Set(dias)].sort((a, b) => a - b));
  });

  test('proximoMarco e marcoDe nas bordas', () => {
    assert.equal(proximoMarco(0)?.dias, 3);
    assert.equal(proximoMarco(3)?.dias, 7);
    assert.equal(proximoMarco(999)?.dias, 1000);
    assert.equal(proximoMarco(1000), undefined);
    assert.equal(marcoDe(0), undefined);
    assert.equal(marcoDe(2), undefined);
    assert.equal(marcoDe(3)?.dias, 3);
    assert.equal(marcoDe(6)?.dias, 3);
    assert.equal(marcoDe(5000)?.dias, 1000);
  });
});

describe('calendarioRecente', () => {
  test('5 semanas de domingo a sábado, terminando na semana de hoje', () => {
    const hoje = '2026-12-23'; // quarta-feira
    const cal = calendarioRecente(['2026-12-22', '2026-11-22'], hoje, 5);
    assert.equal(cal.length, 5);
    assert.ok(cal.every((s) => s.length === 7));
    assert.equal(cal[0][0].dia, '2026-11-22'); // domingo
    assert.equal(cal[4][6].dia, '2026-12-26'); // sábado
    assert.equal(cal[0][0].leu, true);
    assert.deepEqual(cal[4][3], { dia: hoje, leu: false, futuro: false, hoje: true });
    assert.deepEqual(cal[4][2], { dia: '2026-12-22', leu: true, futuro: false, hoje: false });
    assert.deepEqual(cal[4].slice(4).map((c) => c.futuro), [true, true, true]);
  });

  test('hoje no domingo e no sábado; semana atravessando o ano', () => {
    assert.equal(calendarioRecente([], '2026-12-20', 1)[0][0].hoje, true);
    const sabado = calendarioRecente([], '2026-12-26', 1)[0];
    assert.equal(sabado[6].hoje, true);
    assert.ok(sabado.every((c) => !c.futuro));
    const virada = calendarioRecente([], '2027-01-01', 1)[0];
    assert.equal(virada[0].dia, '2026-12-27');
    assert.equal(virada[6].dia, '2027-01-02');
  });
});

describe('ofensiva guardada no aparelho', () => {
  beforeEach(() => limparArmazenamento());
  afterEach(() => mock.timers.reset());

  function em(dataHora: string) {
    mock.timers.reset();
    mock.timers.enable({ apis: ['Date'], now: new Date(dataHora) });
  }

  test('primeira abertura: zerado, sem recorde', () => {
    em('2026-12-21T12:00:00');
    assert.deepEqual(lerOfensiva(), { atual: 0, leuHoje: false, jaLeu: false, recorde: 0 });
    assert.deepEqual(diasDeLeitura(), []);
  });

  test('registra o dia uma vez só, mesmo marcando vários capítulos', () => {
    em('2026-12-21T08:00:00');
    registrarLeituraHoje();
    registrarLeituraHoje();
    assert.deepEqual(diasDeLeitura(), ['2026-12-21']);
  });

  test('virada de dia: 23h59 e 00h01 contam como dois dias', () => {
    em('2026-12-21T23:59:00');
    registrarLeituraHoje();
    em('2026-12-22T00:01:00');
    registrarLeituraHoje();
    assert.deepEqual(diasDeLeitura(), ['2026-12-21', '2026-12-22']);
    assert.equal(lerOfensiva().atual, 2);
  });

  test('recorde fica guardado depois que a ofensiva quebra', () => {
    for (let d = 1; d <= 4; d++) {
      em(`2026-12-0${d}T10:00:00`);
      registrarLeituraHoje();
    }
    assert.equal(lerOfensiva().recorde, 4);
    em('2026-12-10T10:00:00');
    registrarLeituraHoje();
    assert.deepEqual(lerOfensiva(), { atual: 1, leuHoje: true, jaLeu: true, recorde: 4 });
  });

  test('histórico guarda no máximo 1200 dias (os mais recentes)', () => {
    const dias = diasAte('2026-12-21', 1201);
    for (const d of dias) {
      em(`${d}T10:00:00`);
      registrarLeituraHoje();
    }
    const salvos = diasDeLeitura();
    assert.equal(salvos.length, 1200);
    assert.equal(salvos[0], dias[1]);
    assert.equal(salvos.at(-1), '2026-12-21');
  });

  test('marcoParaCelebrar celebra cada marco uma única vez', () => {
    assert.equal(marcoParaCelebrar(0), undefined);
    assert.equal(marcoParaCelebrar(2), undefined);
    assert.equal(marcoParaCelebrar(3)?.dias, 3);
    assert.equal(marcoParaCelebrar(3), undefined);
    assert.equal(marcoParaCelebrar(6), undefined);
    assert.equal(marcoParaCelebrar(7)?.dias, 7);
  });

  test('marcoParaCelebrar: pulo de vários marcos celebra só o maior; ofensiva refeita não repete', () => {
    assert.equal(marcoParaCelebrar(16)?.dias, 14);
    assert.equal(marcoParaCelebrar(3), undefined);
    assert.equal(marcoParaCelebrar(21)?.dias, 21);
  });
});
