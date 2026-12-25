import type { ResultadoSalvar, Vaga, ValoresFormulario } from './tipos.ts';

export async function listarVagas(signal: AbortSignal): Promise<Vaga[]> {
  const resposta = await fetch('/api/vagas', { signal });
  if (!resposta.ok) {
    throw new Error(`A API respondeu ${resposta.status}`);
  }
  return resposta.json();
}

export async function criarVaga(valores: ValoresFormulario): Promise<ResultadoSalvar> {
  const resposta = await fetch('/api/vagas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(valores),
  });
  if (resposta.ok) {
    return { ok: true };
  }
  if (resposta.status === 400) {
    const { erros } = await resposta.json();
    if (erros) {
      return { ok: false, erros };
    }
  }
  throw new Error(`A API respondeu ${resposta.status}`);
}
