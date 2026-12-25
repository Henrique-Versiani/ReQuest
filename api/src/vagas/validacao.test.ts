import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validarVaga } from './validacao.ts';

const minima = { titulo: 'Dev Júnior', empresa: 'Acme' };
const minimaValidada = { ...minima, link: null, prazo: null, status: 'salva' };

function camposComErro(corpo: unknown): string[] {
  const resultado = validarVaga(corpo);
  return resultado.ok ? [] : Object.keys(resultado.erros);
}

test('aceita só título e empresa, com status salva', () => {
  assert.deepEqual(validarVaga(minima), { ok: true, dados: minimaValidada });
});

test('aceita todos os campos válidos', () => {
  const completa = {
    ...minima,
    link: 'https://acme.com/vagas/1',
    prazo: '2027-01-15',
    status: 'entrevista',
  };
  assert.deepEqual(validarVaga(completa), { ok: true, dados: completa });
});

test('recusa sem título e sem empresa, com os dois erros juntos', () => {
  assert.deepEqual(validarVaga({}), {
    ok: false,
    erros: { titulo: 'Informe o título', empresa: 'Informe a empresa' },
  });
});

test('recusa título só com espaços, tab ou quebra de linha', () => {
  for (const titulo of ['   ', '\t', '\n', ' \t\r\n ']) {
    assert.deepEqual(camposComErro({ ...minima, titulo }), ['titulo']);
  }
});

test('recusa título como número', () => {
  assert.deepEqual(camposComErro({ ...minima, titulo: 123 }), ['titulo']);
});

test('recusa status fora da lista', () => {
  assert.deepEqual(camposComErro({ ...minima, status: 'aprovada' }), ['status']);
});

test('recusa prazo que não existe no calendário', () => {
  assert.deepEqual(camposComErro({ ...minima, prazo: '2027-02-30' }), ['prazo']);
});

test('recusa prazo em outro formato', () => {
  assert.deepEqual(camposComErro({ ...minima, prazo: '20/01/2027' }), ['prazo']);
});

test('aceita prazo que já passou', () => {
  assert.deepEqual(validarVaga({ ...minima, prazo: '2020-01-15' }), {
    ok: true,
    dados: { ...minimaValidada, prazo: '2020-01-15' },
  });
});

test('recusa link javascript:', () => {
  assert.deepEqual(camposComErro({ ...minima, link: 'javascript:alert(1)' }), ['link']);
});

test('transforma link vazio em null', () => {
  assert.deepEqual(validarVaga({ ...minima, link: '' }), { ok: true, dados: minimaValidada });
});

test('ignora id, criada_em e status_desde', () => {
  const corpo = { ...minima, id: 999, criada_em: '2000-01-01', status_desde: '2000-01-01' };
  assert.deepEqual(validarVaga(corpo), { ok: true, dados: minimaValidada });
});

test('recusa JSON que não é objeto', () => {
  for (const corpo of [[], null, 'texto', 1]) {
    assert.deepEqual(camposComErro(corpo), ['corpo']);
  }
});

test('recusa quando não há corpo', () => {
  assert.deepEqual(camposComErro(undefined), ['corpo']);
});

test('remove espaços, tabs e quebras de linha do começo e do fim', () => {
  const corpo = {
    titulo: ' \tDev  Júnior\n',
    empresa: '\r\nAcme ',
    link: ' https://acme.com\n',
    prazo: '\t2027-01-15 ',
    status: ' enviada ',
  };
  assert.deepEqual(validarVaga(corpo), {
    ok: true,
    dados: {
      titulo: 'Dev  Júnior',
      empresa: 'Acme',
      link: 'https://acme.com',
      prazo: '2027-01-15',
      status: 'enviada',
    },
  });
});

test('recusa valores que não são texto em link e prazo', () => {
  assert.deepEqual(camposComErro({ ...minima, link: 0, prazo: false }), ['link', 'prazo']);
});
