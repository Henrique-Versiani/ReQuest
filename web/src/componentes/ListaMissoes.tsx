import type { Vaga } from '../tipos.ts';
import { CartaoMissao } from './CartaoMissao.tsx';

export function ListaMissoes({ vagas }: { vagas: Vaga[] }) {
  if (vagas.length === 0) {
    return <p>Nenhuma missão ainda</p>;
  }

  return (
    <ul className="lista">
      {vagas.map((vaga) => (
        <li key={vaga.id}>
          <CartaoMissao vaga={vaga} />
        </li>
      ))}
    </ul>
  );
}
