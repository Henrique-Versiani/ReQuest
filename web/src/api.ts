import type { Vaga } from './tipos.ts';

export async function listarVagas(signal: AbortSignal): Promise<Vaga[]> {
  const resposta = await fetch('/api/vagas', { signal });
  if (!resposta.ok) {
    throw new Error(`A API respondeu ${resposta.status}`);
  }
  return resposta.json();
}
