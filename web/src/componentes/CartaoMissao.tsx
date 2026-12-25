import { FASES, type Vaga } from '../tipos.ts';

function formatarPrazo(prazo: string): string {
  return prazo.split('-').reverse().join('/');
}

export function CartaoMissao({ vaga }: { vaga: Vaga }) {
  return (
    <article className="cartao">
      <h3>{vaga.titulo}</h3>
      <p>{vaga.empresa}</p>
      <p>Fase: {FASES[vaga.status]}</p>
      <p>{vaga.prazo ? `Prazo: ${formatarPrazo(vaga.prazo)}` : 'Sem prazo'}</p>
      {vaga.link && (
        <a href={vaga.link} target="_blank" rel="noopener noreferrer">
          Ver vaga (abre em nova aba)
        </a>
      )}
    </article>
  );
}
