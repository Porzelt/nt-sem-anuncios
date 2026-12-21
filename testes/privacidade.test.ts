import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { acharNaLinha, lerTermos } from '../scripts/conferir-privacidade.mjs';

// Exemplos inventados e montados em partes, para o próprio script não acusá-los.
const arroba = '@';

describe('conferir-privacidade', () => {
  test('acha e-mail, telefone, CPF, CEP e chaves', () => {
    const casos: [string, string][] = [
      [`fale com fulano${arroba}exemplo.com.br`, 'e-mail'],
      ['ligue (00) '.replace('00', '11') + '9'.repeat(5) + '-0000', 'telefone'],
      ['+55 11 ' + '9'.repeat(5) + '0000', 'telefone'],
      ['000.000' + '.000-00', 'CPF'],
      ['00000' + '-000', 'CEP'],
      ['ghp_' + 'a'.repeat(36), 'chave ou token'],
      ['-----BEGIN ' + 'PRIVATE KEY-----', 'chave ou token'],
    ];
    for (const [linha, tipo] of casos) assert.deepEqual(acharNaLinha(linha), [tipo], tipo);
  });

  test('não acusa números, versões e links do projeto', () => {
    for (const linha of [
      'https://play.google.com/apps/internaltest/4701550953762157666',
      '7957 versículos, 21/12/2026, 1.4.1 (11), 1080x1920',
      'https://play.google.com/store/apps/details?id=com.porzelt.ntsemanuncios&referrer=utm_source%3Digreja',
      `Co-Authored-By: Claude <noreply${arroba}anthropic.com>`,
    ])
      assert.deepEqual(acharNaLinha(linha), [], linha);
  });

  test('o e-mail de contato só é aceito na política de privacidade', () => {
    const linha = `contato: fulano${arroba}exemplo.com`;
    assert.deepEqual(acharNaLinha(linha, [], 'docs/privacidade.html'), []);
    assert.deepEqual(acharNaLinha(linha, [], 'docs/marketing.md'), ['e-mail']);
  });

  test('usa a lista privada, sem diferenciar maiúsculas', () => {
    const termos = lerTermos('# comentário\r\nabacax[ií]\r\n\r\n');
    assert.equal(termos.length, 1);
    assert.deepEqual(acharNaLinha('Grupo do ABACAXI', termos), ['termo da lista privada']);
    assert.deepEqual(acharNaLinha('comentário', termos), []);
  });
});
