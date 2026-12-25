import { FASES, type Vaga } from '../tipos.ts';

function formatarPrazo(prazo: string): string {
  return prazo.split('-').reverse().join('/');
}

type Props = {
  vaga: Vaga;
  aoEditar: (vaga: Vaga) => void;
  aoExcluir: (vaga: Vaga) => void;
};

export function idBotaoEditar(id: number): string {
  return `editar-${id}`;
}

export function idBotaoExcluir(id: number): string {
  return `excluir-${id}`;
}

export function CartaoMissao({ vaga, aoEditar, aoExcluir }: Props) {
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
      <div className="botoes">
        <button
          type="button"
          id={idBotaoEditar(vaga.id)}
          aria-label={`Editar ${vaga.titulo}`}
          onClick={() => aoEditar(vaga)}
        >
          Editar
        </button>
        <button
          type="button"
          id={idBotaoExcluir(vaga.id)}
          aria-label={`Excluir ${vaga.titulo}`}
          onClick={() => aoExcluir(vaga)}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}
