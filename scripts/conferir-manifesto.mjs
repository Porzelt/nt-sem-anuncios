// Confere as permissões do manifesto de um .aab (ou .apk) antes de enviar à
// Play Console. Falha se aparecer INTERNET, AD_ID, qualquer permissão
// bloqueada no app.json ou qualquer permissão fora da lista aprovada.
//
// Uso: node scripts/conferir-manifesto.mjs <caminho do .aab ou .apk>
//
// Sem dependências: o .aab/.apk é um zip (lido com zlib). No .aab o manifesto
// fica em <módulo>/manifest/AndroidManifest.xml em protobuf (formato do
// aapt2); no .apk, em AndroidManifest.xml no XML binário do Android.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

// Permissões que vêm das bibliotecas e já foram aprovadas (PROJETO.md, v1.2):
// lembrete diário local (expo-notifications) e a permissão interna que o
// AndroidX declara com o nome do pacote. Qualquer outra precisa de decisão
// do usuário e de entrada aqui (ou em android.permissions do app.json).
const APROVADAS_POR_BIBLIOTECA = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.WAKE_LOCK',
];

// Nunca, mesmo que alguém as aprove por engano: quebram a promessa do app.
const SEMPRE_PROIBIDAS = [
  'android.permission.INTERNET',
  'com.google.android.gms.permission.AD_ID',
  // Origem da instalação; vem do expo-application (por expo-notifications).
  'com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE',
];

/** Lista aprovada e lista proibida, derivadas do app.json. */
export function regrasDoAppJson(appJson = JSON.parse(readFileSync(join(raiz, 'app.json'), 'utf8'))) {
  const android = appJson.expo.android;
  const completa = (p) => (p.includes('.') ? p : `android.permission.${p}`);
  const proibidas = new Set([...SEMPRE_PROIBIDAS, ...(android.blockedPermissions ?? []).map(completa)]);
  const aprovadas = new Set(
    [
      ...APROVADAS_POR_BIBLIOTECA,
      ...(android.permissions ?? []).map(completa),
      `${android.package}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`,
    ].filter((p) => !proibidas.has(p)),
  );
  return { aprovadas, proibidas };
}

// ---------- zip ----------

/** Lê as entradas de um zip: Map<nome, () => Buffer>. */
export function lerZip(buffer) {
  let fim = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 22 - 0xffff); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      fim = i;
      break;
    }
  }
  if (fim < 0) throw new Error('não é um arquivo zip (.aab/.apk)');
  const quantidade = buffer.readUInt16LE(fim + 10);
  let p = buffer.readUInt32LE(fim + 16);
  const entradas = new Map();
  for (let n = 0; n < quantidade; n++) {
    if (buffer.readUInt32LE(p) !== 0x02014b50) throw new Error('diretório do zip corrompido');
    const metodo = buffer.readUInt16LE(p + 10);
    const tamanho = buffer.readUInt32LE(p + 20);
    const tamNome = buffer.readUInt16LE(p + 28);
    const tamExtra = buffer.readUInt16LE(p + 30);
    const tamComentario = buffer.readUInt16LE(p + 32);
    const local = buffer.readUInt32LE(p + 42);
    const nome = buffer.toString('utf8', p + 46, p + 46 + tamNome);
    entradas.set(nome, () => {
      const inicio = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
      const dados = buffer.subarray(inicio, inicio + tamanho);
      if (metodo === 0) return dados;
      if (metodo === 8) return inflateRawSync(dados);
      throw new Error(`${nome}: compressão ${metodo} não suportada`);
    });
    p += 46 + tamNome + tamExtra + tamComentario;
  }
  return entradas;
}

// ---------- manifesto em protobuf (.aab) ----------

function lerVarint(b, pos) {
  let valor = 0;
  let mult = 1;
  for (;;) {
    const byte = b[pos.i++];
    valor += (byte & 0x7f) * mult;
    if (byte < 0x80) return valor;
    mult *= 128;
  }
}

/** Campos de uma mensagem protobuf: [número, valor] (valor = Buffer se length-delimited). */
function camposProto(b) {
  const campos = [];
  const pos = { i: 0 };
  while (pos.i < b.length) {
    const chave = lerVarint(b, pos);
    const numero = Math.floor(chave / 8);
    const tipo = chave & 7;
    if (tipo === 0) campos.push([numero, lerVarint(b, pos)]);
    else if (tipo === 1) pos.i += 8;
    else if (tipo === 5) pos.i += 4;
    else if (tipo === 2) {
      const tam = lerVarint(b, pos);
      campos.push([numero, b.subarray(pos.i, pos.i + tam)]);
      pos.i += tam;
    } else throw new Error(`protobuf inválido (tipo ${tipo})`);
  }
  return campos;
}

/**
 * XmlNode { element = 1 } ; XmlElement { name = 3, attribute = 4, child = 5 } ;
 * XmlAttribute { name = 2, value = 3 } (Resources.proto do aapt2).
 */
export function elementosProto(no, saida = []) {
  for (const [n, el] of camposProto(no)) {
    if (n !== 1) continue;
    const elemento = { nome: '', atributos: {} };
    for (const [m, v] of camposProto(el)) {
      if (m === 3) elemento.nome = v.toString('utf8');
      else if (m === 4) {
        let nome = '';
        let valor = '';
        for (const [k, x] of camposProto(v)) {
          if (k === 2) nome = x.toString('utf8');
          else if (k === 3) valor = x.toString('utf8');
        }
        elemento.atributos[nome] = valor;
      } else if (m === 5) elementosProto(v, saida);
    }
    saida.push(elemento);
  }
  return saida;
}

// ---------- manifesto em XML binário (.apk) ----------

function lerStringPool(b, base) {
  const quantidade = b.readUInt32LE(base + 8);
  const utf8 = (b.readUInt32LE(base + 16) & 0x100) !== 0;
  const inicio = base + b.readUInt32LE(base + 20);
  const strings = [];
  for (let n = 0; n < quantidade; n++) {
    let p = inicio + b.readUInt32LE(base + 28 + n * 4);
    if (utf8) {
      p += b[p] & 0x80 ? 2 : 1; // comprimento em caracteres
      let bytes = b[p];
      if (bytes & 0x80) bytes = ((bytes & 0x7f) << 8) | b[p + 1];
      p += b[p] & 0x80 ? 2 : 1;
      strings.push(b.toString('utf8', p, p + bytes));
    } else {
      let tam = b.readUInt16LE(p);
      p += 2;
      if (tam & 0x8000) {
        tam = ((tam & 0x7fff) << 16) | b.readUInt16LE(p);
        p += 2;
      }
      strings.push(b.toString('utf16le', p, p + tam * 2));
    }
  }
  return strings;
}

export function elementosAxml(b) {
  if (b.readUInt16LE(0) !== 0x0003) throw new Error('AndroidManifest.xml não está em XML binário');
  let strings = [];
  const saida = [];
  let p = b.readUInt16LE(2);
  while (p + 8 <= b.length) {
    const tipo = b.readUInt16LE(p);
    const tamanho = b.readUInt32LE(p + 4);
    if (tipo === 0x0001) strings = lerStringPool(b, p);
    else if (tipo === 0x0102) {
      const elemento = { nome: strings[b.readUInt32LE(p + 20)] ?? '', atributos: {} };
      const inicio = p + 16 + b.readUInt16LE(p + 24);
      const passo = b.readUInt16LE(p + 26);
      for (let a = 0; a < b.readUInt16LE(p + 28); a++) {
        const q = inicio + a * passo;
        const bruto = b.readUInt32LE(q + 8);
        const tipoValor = b[q + 15];
        const indice = bruto !== 0xffffffff ? bruto : tipoValor === 3 ? b.readUInt32LE(q + 16) : -1;
        elemento.atributos[strings[b.readUInt32LE(q + 4)] ?? ''] = indice >= 0 ? strings[indice] : '';
      }
      saida.push(elemento);
    }
    if (tamanho <= 0) break;
    p += tamanho;
  }
  return saida;
}

// ---------- conferência ----------

/** Permissões pedidas (uses-permission) em cada manifesto do arquivo. */
export function permissoesDoArquivo(caminho) {
  const entradas = lerZip(readFileSync(caminho));
  const manifestos = [...entradas.keys()].filter(
    (n) => n === 'AndroidManifest.xml' || /^[^/]+\/manifest\/AndroidManifest\.xml$/.test(n),
  );
  if (!manifestos.length) throw new Error('nenhum AndroidManifest.xml no arquivo');
  const permissoes = new Set();
  const textoBruto = [];
  for (const nome of manifestos) {
    const dados = entradas.get(nome)();
    textoBruto.push(dados.toString('latin1'), dados.toString('utf16le'));
    const elementos = nome === 'AndroidManifest.xml' ? elementosAxml(dados) : elementosProto(dados);
    for (const el of elementos) {
      if (el.nome === 'uses-permission' || el.nome === 'uses-permission-sdk-23') {
        if (el.atributos.name) permissoes.add(el.atributos.name);
      }
    }
  }
  return { manifestos, permissoes: [...permissoes].sort(), textoBruto: textoBruto.join('\n') };
}

/** Devolve { ok, linhas } para imprimir. */
export function conferir(caminho, regras = regrasDoAppJson()) {
  const { manifestos, permissoes, textoBruto } = permissoesDoArquivo(caminho);
  const problemas = [];
  const linhas = [`Manifestos lidos: ${manifestos.join(', ')}`, 'Permissões pedidas:'];
  for (const p of permissoes) {
    let estado = 'aprovada';
    if (regras.proibidas.has(p)) estado = 'PROIBIDA';
    else if (!regras.aprovadas.has(p)) estado = 'FORA DA LISTA APROVADA';
    linhas.push(`  ${estado === 'aprovada' ? 'ok ' : 'XX '} ${p}${estado === 'aprovada' ? '' : `  <- ${estado}`}`);
    if (estado !== 'aprovada') problemas.push(p);
  }
  if (!permissoes.length) linhas.push('  (nenhuma)');
  // Rede de segurança: INTERNET e AD_ID não podem aparecer em lugar nenhum.
  for (const nome of ['android.permission.INTERNET', 'AD_ID']) {
    if (textoBruto.includes(nome) && !problemas.some((p) => p.includes(nome))) {
      linhas.push(`XX  "${nome}" aparece no manifesto fora de uses-permission: confira à mão`);
      problemas.push(nome);
    }
  }
  linhas.push(problemas.length ? `FALHOU: ${problemas.length} problema(s). Não envie este build.` : 'OK: manifesto dentro da lista aprovada.');
  return { ok: problemas.length === 0, linhas, permissoes };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const caminho = process.argv[2];
  if (!caminho) {
    console.error('Uso: node scripts/conferir-manifesto.mjs <arquivo .aab ou .apk>');
    process.exit(2);
  }
  try {
    const { ok, linhas } = conferir(caminho);
    console.log(linhas.join('\n'));
    process.exit(ok ? 0 : 1);
  } catch (e) {
    console.error(`Erro ao ler ${caminho}: ${e.message}`);
    process.exit(2);
  }
}
