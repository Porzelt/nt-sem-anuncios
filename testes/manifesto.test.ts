// Testa scripts/conferir-manifesto.mjs com .aab/.apk falsos, gerados numa
// pasta temporária do sistema (fora do repositório).
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import { crc32, deflateRawSync } from 'node:zlib';

import { conferir, regrasDoAppJson } from '../scripts/conferir-manifesto.mjs';

const pasta = mkdtempSync(join(tmpdir(), 'nt-manifesto-'));
after(() => rmSync(pasta, { recursive: true, force: true }));

// ---------- zip ----------
function zip(arquivos: Record<string, Buffer>, comprimir = true): Buffer {
  const locais: Buffer[] = [];
  const centrais: Buffer[] = [];
  let offset = 0;
  for (const [nome, dados] of Object.entries(arquivos)) {
    const n = Buffer.from(nome);
    const corpo = comprimir ? deflateRawSync(dados) : dados;
    const l = Buffer.alloc(30);
    l.writeUInt32LE(0x04034b50, 0);
    l.writeUInt16LE(comprimir ? 8 : 0, 8);
    l.writeUInt32LE(crc32(dados), 14);
    l.writeUInt32LE(corpo.length, 18);
    l.writeUInt32LE(dados.length, 22);
    l.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0);
    c.writeUInt16LE(comprimir ? 8 : 0, 10);
    c.writeUInt32LE(crc32(dados), 16);
    c.writeUInt32LE(corpo.length, 20);
    c.writeUInt32LE(dados.length, 24);
    c.writeUInt16LE(n.length, 28);
    c.writeUInt32LE(offset, 42);
    locais.push(l, n, corpo);
    centrais.push(c, n);
    offset += 30 + n.length + corpo.length;
  }
  const dir = Buffer.concat(centrais);
  const fim = Buffer.alloc(22);
  fim.writeUInt32LE(0x06054b50, 0);
  fim.writeUInt16LE(Object.keys(arquivos).length, 8);
  fim.writeUInt16LE(Object.keys(arquivos).length, 10);
  fim.writeUInt32LE(dir.length, 12);
  fim.writeUInt32LE(offset, 16);
  return Buffer.concat([...locais, dir, fim]);
}

// ---------- protobuf (formato do .aab) ----------
function varint(n: number): Buffer {
  const bytes: number[] = [];
  while (n >= 0x80) {
    bytes.push((n & 0x7f) | 0x80);
    n = Math.floor(n / 128);
  }
  bytes.push(n);
  return Buffer.from(bytes);
}
const campo = (numero: number, valor: Buffer | string) => {
  const b = typeof valor === 'string' ? Buffer.from(valor) : valor;
  return Buffer.concat([varint((numero << 3) | 2), varint(b.length), b]);
};
const ANDROID = 'http://schemas.android.com/apk/res/android';
function atributo(nome: string, valor: string) {
  // namespace_uri = 1, name = 2, value = 3, resource_id = 5 (varint)
  return Buffer.concat([campo(1, ANDROID), campo(2, nome), campo(3, valor), varint((5 << 3) | 0), varint(0x01010003)]);
}
function elemento(nome: string, atributos: [string, string][], filhos: Buffer[] = []): Buffer {
  const el = Buffer.concat([
    campo(3, nome),
    ...atributos.map(([n, v]) => campo(4, atributo(n, v))),
    ...filhos.map((f) => campo(5, f)),
  ]);
  return campo(1, el); // XmlNode.element
}
function manifestoProto(permissoes: string[], extra: Buffer[] = []): Buffer {
  return elemento('manifest', [['package', 'com.porzelt.ntsemanuncios']], [
    ...permissoes.map((p) => elemento('uses-permission', [['name', p]])),
    elemento('application', [['label', 'Novo Testamento']], extra),
  ]);
}

// ---------- XML binário (formato do .apk) ----------
function manifestoAxml(permissoes: string[]): Buffer {
  const strings = ['name', 'manifest', 'uses-permission', ...permissoes];
  const corpos = strings.map((s) => {
    const b = Buffer.alloc(4 + s.length * 2);
    b.writeUInt16LE(s.length, 0);
    b.write(s, 2, 'utf16le');
    return b;
  });
  const offsets = Buffer.alloc(strings.length * 4);
  let o = 0;
  corpos.forEach((c, i) => {
    offsets.writeUInt32LE(o, i * 4);
    o += c.length;
  });
  const cabecalhoPool = Buffer.alloc(28);
  const dadosPool = Buffer.concat(corpos);
  cabecalhoPool.writeUInt16LE(0x0001, 0);
  cabecalhoPool.writeUInt16LE(28, 2);
  cabecalhoPool.writeUInt32LE(28 + offsets.length + dadosPool.length, 4);
  cabecalhoPool.writeUInt32LE(strings.length, 8);
  cabecalhoPool.writeUInt32LE(28 + offsets.length, 20);
  const pool = Buffer.concat([cabecalhoPool, offsets, dadosPool]);

  const inicioElemento = (nomeIdx: number, attrs: [number, number][]) => {
    const b = Buffer.alloc(36 + attrs.length * 20);
    b.writeUInt16LE(0x0102, 0);
    b.writeUInt16LE(16, 2);
    b.writeUInt32LE(b.length, 4);
    b.writeUInt32LE(0xffffffff, 12);
    b.writeUInt32LE(0xffffffff, 16);
    b.writeUInt32LE(nomeIdx, 20);
    b.writeUInt16LE(20, 24);
    b.writeUInt16LE(20, 26);
    b.writeUInt16LE(attrs.length, 28);
    attrs.forEach(([n, v], i) => {
      const q = 36 + i * 20;
      b.writeUInt32LE(0xffffffff, q);
      b.writeUInt32LE(n, q + 4);
      b.writeUInt32LE(v, q + 8);
      b.writeUInt16LE(8, q + 12);
      b[q + 15] = 3;
      b.writeUInt32LE(v, q + 16);
    });
    return b;
  };
  const nos = [inicioElemento(1, []), ...permissoes.map((_, i) => inicioElemento(2, [[0, 3 + i]]))];
  const corpo = Buffer.concat([pool, ...nos]);
  const cabecalho = Buffer.alloc(8);
  cabecalho.writeUInt16LE(0x0003, 0);
  cabecalho.writeUInt16LE(8, 2);
  cabecalho.writeUInt32LE(8 + corpo.length, 4);
  return Buffer.concat([cabecalho, corpo]);
}

function salvar(nome: string, conteudo: Buffer) {
  const caminho = join(pasta, nome);
  writeFileSync(caminho, conteudo);
  return caminho;
}

const ATUAIS = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.WAKE_LOCK',
  'com.porzelt.ntsemanuncios.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION',
];

describe('conferir-manifesto', () => {
  test('lista derivada do app.json: INTERNET e AD_ID proibidas, as do lembrete aprovadas', () => {
    const { aprovadas, proibidas } = regrasDoAppJson();
    assert.ok(proibidas.has('android.permission.INTERNET'));
    assert.ok(proibidas.has('com.google.android.gms.permission.AD_ID'));
    assert.ok(proibidas.has('com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE'));
    assert.ok(proibidas.has('android.permission.READ_APP_BADGE'));
    for (const p of ATUAIS) assert.ok(aprovadas.has(p), p);
  });

  test('.aab com as permissões atuais passa', () => {
    const aab = salvar('ok.aab', zip({ 'base/manifest/AndroidManifest.xml': manifestoProto(ATUAIS), 'base/dex/classes.dex': Buffer.alloc(10) }));
    const r = conferir(aab);
    assert.equal(r.ok, true, r.linhas.join('\n'));
    assert.deepEqual(r.permissoes, [...ATUAIS].sort());
  });

  test('.aab sem compressão também é lido', () => {
    const aab = salvar('stored.aab', zip({ 'base/manifest/AndroidManifest.xml': manifestoProto(ATUAIS) }, false));
    assert.equal(conferir(aab).ok, true);
  });

  for (const ruim of ['android.permission.INTERNET', 'com.google.android.gms.permission.AD_ID', 'android.permission.CAMERA', 'android.permission.READ_APP_BADGE']) {
    test(`.aab com ${ruim.split('.').at(-1)} falha`, () => {
      const aab = salvar(`ruim-${ruim}.aab`, zip({ 'base/manifest/AndroidManifest.xml': manifestoProto([...ATUAIS, ruim]) }));
      const r = conferir(aab);
      assert.equal(r.ok, false);
      assert.ok(r.linhas.some((l) => l.includes(ruim) && l.startsWith('  XX')), r.linhas.join('\n'));
    });
  }

  test('permissão em outro módulo do .aab também conta', () => {
    const aab = salvar('modulo.aab', zip({
      'base/manifest/AndroidManifest.xml': manifestoProto(ATUAIS),
      'extra/manifest/AndroidManifest.xml': manifestoProto(['android.permission.INTERNET']),
    }));
    assert.equal(conferir(aab).ok, false);
  });

  test('INTERNET fora de uses-permission (ex.: atributo) também falha', () => {
    const servico = elemento('service', [['permission', 'android.permission.INTERNET']]);
    const aab = salvar('atributo.aab', zip({ 'base/manifest/AndroidManifest.xml': manifestoProto(ATUAIS, [servico]) }));
    assert.equal(conferir(aab).ok, false);
  });

  test('atributo android:permission de serviço (ex.: BIND_JOB_SERVICE) não é confundido com permissão pedida', () => {
    const servico = elemento('service', [['permission', 'android.permission.BIND_JOB_SERVICE']]);
    const aab = salvar('servico.aab', zip({ 'base/manifest/AndroidManifest.xml': manifestoProto(ATUAIS, [servico]) }));
    assert.equal(conferir(aab).ok, true);
  });

  test('.apk (XML binário) passa e falha do mesmo jeito', () => {
    const ok = salvar('ok.apk', zip({ 'AndroidManifest.xml': manifestoAxml(ATUAIS) }));
    const r = conferir(ok);
    assert.equal(r.ok, true, r.linhas.join('\n'));
    assert.deepEqual(r.permissoes, [...ATUAIS].sort());
    const ruim = salvar('ruim.apk', zip({ 'AndroidManifest.xml': manifestoAxml([...ATUAIS, 'android.permission.INTERNET']) }));
    assert.equal(conferir(ruim).ok, false);
  });

  test('arquivo que não é zip dá erro claro', () => {
    assert.throws(() => conferir(salvar('nada.aab', Buffer.from('não sou zip'))), /não é um arquivo zip/);
  });
});
