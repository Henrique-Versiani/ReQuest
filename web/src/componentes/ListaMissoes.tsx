import type { Vaga } from '../tipos.ts';
import { CartaoMissao } from './CartaoMissao.tsx';

type Props = {
  vagas: Vaga[];
  aoEditar: (vaga: Vaga) => void;
  aoExcluir: (vaga: Vaga) => void;
};

export function ListaMissoes({ vagas, aoEditar, aoExcluir }: Props) {
  if (vagas.length === 0) {
    return <p className="painel vazia">Nenhuma missão ainda</p>;
  }

  return (
    <ul className="lista">
      {vagas.map((vaga) => (
        <li key={vaga.id}>
          <CartaoMissao vaga={vaga} aoEditar={aoEditar} aoExcluir={aoExcluir} />
        </li>
      ))}
    </ul>
  );
}
