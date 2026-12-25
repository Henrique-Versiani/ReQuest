import type { ResultadoSalvar, Vaga, ValoresFormulario } from './tipos.ts';

export async function listarVagas(signal: AbortSignal): Promise<Vaga[]> {
  const resposta = await fetch('/api/vagas', { signal });
  if (!resposta.ok) {
    throw new Error(`A API respondeu ${resposta.status}`);
  }
  return resposta.json();
}

async function salvar(
  metodo: 'POST' | 'PUT',
  url: string,
  valores: ValoresFormulario,
): Promise<ResultadoSalvar> {
  const resposta = await fetch(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(valores),
  });
  if (resposta.ok) {
    return { tipo: 'salva' };
  }
  if (resposta.status === 404) {
    return { tipo: 'inexistente' };
  }
  if (resposta.status === 400) {
    const { erros } = await resposta.json();
    if (erros) {
      return { tipo: 'invalida', erros };
    }
  }
  throw new Error(`A API respondeu ${resposta.status}`);
}

export function criarVaga(valores: ValoresFormulario): Promise<ResultadoSalvar> {
  return salvar('POST', '/api/vagas', valores);
}

export function atualizarVaga(id: number, valores: ValoresFormulario): Promise<ResultadoSalvar> {
  return salvar('PUT', `/api/vagas/${id}`, valores);
}

export async function excluirVaga(id: number): Promise<'excluida' | 'inexistente'> {
  const resposta = await fetch(`/api/vagas/${id}`, { method: 'DELETE' });
  if (resposta.ok) {
    return 'excluida';
  }
  if (resposta.status === 404) {
    return 'inexistente';
  }
  throw new Error(`A API respondeu ${resposta.status}`);
}
