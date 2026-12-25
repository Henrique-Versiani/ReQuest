import { useEffect, useState } from 'react';
import { criarVaga, listarVagas } from './api.ts';
import { FormularioMissao } from './componentes/FormularioMissao.tsx';
import { ListaMissoes } from './componentes/ListaMissoes.tsx';
import type { Vaga, ValoresFormulario } from './tipos.ts';

type Estado =
  | { tipo: 'carregando' }
  | { tipo: 'erro' }
  | { tipo: 'pronta'; vagas: Vaga[]; desatualizada: boolean };

const MISSAO_VAZIA: ValoresFormulario = {
  titulo: '',
  empresa: '',
  link: '',
  prazo: '',
  status: 'salva',
};

export function App() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    const controle = new AbortController();

    listarVagas(controle.signal)
      .then((vagas) => setEstado({ tipo: 'pronta', vagas, desatualizada: false }))
      .catch(() => {
        if (!controle.signal.aborted) {
          setEstado((atual) =>
            atual.tipo === 'pronta' ? { ...atual, desatualizada: true } : { tipo: 'erro' },
          );
        }
      });

    return () => controle.abort();
  }, [recarga]);

  function recarregar() {
    setRecarga((atual) => atual + 1);
  }

  function tentarDeNovo() {
    setEstado((atual) =>
      atual.tipo === 'pronta' ? { ...atual, desatualizada: false } : { tipo: 'carregando' },
    );
    recarregar();
  }

  async function criar(valores: ValoresFormulario) {
    const resultado = await criarVaga(valores);
    if (resultado.ok) {
      recarregar();
    }
    return resultado;
  }

  return (
    <main>
      <h1>ReQuest</h1>
      <FormularioMissao
        titulo="Nova missão"
        textoBotao="Criar missão"
        valoresIniciais={MISSAO_VAZIA}
        aoSalvar={criar}
      />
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
      {estado.tipo === 'pronta' && (
        <>
          {estado.desatualizada && (
            <div role="alert" className="aviso">
              <p>A missão foi salva, mas não foi possível atualizar a lista.</p>
              <button type="button" onClick={tentarDeNovo}>
                Tentar de novo
              </button>
            </div>
          )}
          <ListaMissoes vagas={estado.vagas} />
        </>
      )}
    </main>
  );
}
