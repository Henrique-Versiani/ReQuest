import { useEffect, useState } from 'react';
import { listarVagas } from './api.ts';
import { ListaMissoes } from './componentes/ListaMissoes.tsx';
import type { Vaga } from './tipos.ts';

type Estado =
  | { tipo: 'carregando' }
  | { tipo: 'erro' }
  | { tipo: 'pronta'; vagas: Vaga[] };

export function App() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();

    listarVagas(controle.signal)
      .then((vagas) => setEstado({ tipo: 'pronta', vagas }))
      .catch(() => {
        if (!controle.signal.aborted) {
          setEstado({ tipo: 'erro' });
        }
      });

    return () => controle.abort();
  }, [tentativa]);

  function tentarDeNovo() {
    setEstado({ tipo: 'carregando' });
    setTentativa((atual) => atual + 1);
  }

  return (
    <main>
      <h1>ReQuest</h1>
      <h2>Missões</h2>
      {estado.tipo === 'carregando' && <p role="status">Carregando missões...</p>}
      {estado.tipo === 'erro' && (
        <div role="alert">
          <p>Não foi possível carregar as missões.</p>
          <button type="button" onClick={tentarDeNovo}>
            Tentar de novo
          </button>
        </div>
      )}
      {estado.tipo === 'pronta' && <ListaMissoes vagas={estado.vagas} />}
    </main>
  );
}
