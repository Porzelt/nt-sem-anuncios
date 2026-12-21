// Procura dados pessoais, senhas e chaves no que vai para o repositório
// público: arquivos atuais (menos os ignorados) e commits ainda não enviados.
// Mostra o tipo e o lugar de cada achado, nunca o conteúdo.
// Uso: node scripts/conferir-privacidade.mjs
// Sai com 0 (limpo), 1 (achados) ou 2 (não deu para conferir).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const LISTA_PRIVADA = '.claude/privado/termos.txt';

const PADROES = [
  ['e-mail', /[\w.+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}/i],
  ['telefone', /(?<!\d)(\+?55[ -]?)?\(?[1-9]\d\)?[ -]?9\d{4}[ -]?\d{4}(?!\d)/],
  ['CPF', /(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)/],
  ['CEP', /(?<!\d)\d{5}-\d{3}(?!\d)/],
  ['chave ou token', /gh[pousr]_\w{20,}|github_pat_\w{20,}|AIza[\w-]{30,}|sk-[\w-]{20,}|AKIA[A-Z0-9]{16}|-----BEGIN [A-Z ]*PRIVATE KEY/],
];

// Contato exigido pela loja e endereços que não são de pessoas.
const EMAIL_LIBERADO_EM = ['docs/privacidade.html'];
const EMAIL_IGNORADO = /^(noreply@|.*@users\.noreply\.github\.com$|git@github\.com$)/i;
// Texto bíblico e arquivos gerados.
const FORA = /^(fonte|assets)\/|^package-lock\.json$|^docs\/revisao-temas\.md$/;
const ARQUIVO_PROIBIDO = /(^|\/)(testadores[^/]*\.(txt|csv)|\.env[^/]*|[^/]*\.(jks|keystore|p8|p12|pem|key)|[^/]*service-account[^/]*\.json)$/i;

/** Tipos de dado encontrados em uma linha. */
export function acharNaLinha(linha, termos = [], arquivo = '') {
  const tipos = [];
  for (const [tipo, padrao] of PADROES) {
    if (tipo === 'e-mail') {
      const emails = linha.match(new RegExp(padrao, 'gi')) ?? [];
      if (EMAIL_LIBERADO_EM.includes(arquivo) || emails.every((e) => EMAIL_IGNORADO.test(e))) continue;
    }
    if (padrao.test(linha)) tipos.push(tipo);
  }
  if (termos.some((t) => t.test(linha))) tipos.push('termo da lista privada');
  return tipos;
}

/** Lê a lista privada: uma expressão por linha, # para comentário. */
export function lerTermos(texto) {
  return texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => new RegExp(l, 'i'));
}

function conferir() {
  const git = (...args) =>
    execFileSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: raiz, encoding: 'utf8', maxBuffer: 2 ** 28 });
  const lista = join(raiz, LISTA_PRIVADA);
  if (!existsSync(lista)) {
    console.error(`Falta ${LISTA_PRIVADA}: sem ela não dá para conferir os dados do usuário.`);
    process.exit(2);
  }
  const termos = lerTermos(readFileSync(lista, 'utf8'));
  const achados = new Set();
  const olhar = (texto, arquivo, onde) => {
    for (const tipo of acharNaLinha(texto, termos, arquivo)) achados.add(`${onde}: ${tipo}`);
  };

  const arquivos = new Set(git('ls-files', '-z', '-co', '--exclude-standard').split('\0').filter(Boolean));
  for (const arquivo of arquivos) {
    if (ARQUIVO_PROIBIDO.test(arquivo)) achados.add(`${arquivo}: arquivo que não pode ir para o repositório`);
    olhar(arquivo, '', `${arquivo} (nome do arquivo)`);
    if (FORA.test(arquivo) || !existsSync(join(raiz, arquivo))) continue;
    const texto = readFileSync(join(raiz, arquivo), 'utf8');
    if (texto.includes('\0')) continue; // imagem ou outro binário
    texto.split('\n').forEach((linha, i) => olhar(linha, arquivo, `${arquivo}:${i + 1}`));
  }

  // Um dado apagado em um commit seguinte continua visível no histórico.
  const novos = git('rev-list', 'HEAD', '--not', '--remotes').split('\n').filter(Boolean);
  for (const commit of novos) {
    const curto = commit.slice(0, 7);
    olhar(git('log', '-1', '--format=%B', commit).replace(/\n/g, ' '), '', `commit ${curto} (mensagem)`);
    let arquivo = '';
    for (const linha of git('show', '--format=', '--unified=0', '--no-ext-diff', commit).split('\n')) {
      if (linha.startsWith('+++ ')) arquivo = linha.slice(4).replace(/^b\//, '').trim();
      else if (linha.startsWith('+') && !FORA.test(arquivo)) olhar(linha.slice(1), arquivo, `commit ${curto}, ${arquivo}`);
    }
  }

  if (achados.size) {
    console.error(`BLOQUEADO: ${achados.size} achado(s).\n- ${[...achados].join('\n- ')}`);
    process.exit(1);
  }
  console.log(`OK: ${arquivos.size} arquivos e ${novos.length} commits não enviados, sem dados pessoais nos padrões conhecidos.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) conferir();
