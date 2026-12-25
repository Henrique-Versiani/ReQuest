import { useEffect, useRef, useState } from 'react';
import { atualizarVaga, criarVaga, excluirVaga, listarVagas } from './api.ts';
import { idBotaoEditar, idBotaoExcluir } from './componentes/CartaoMissao.tsx';
import { DialogoExcluir } from './componentes/DialogoExcluir.tsx';
import { FormularioMissao } from './componentes/FormularioMissao.tsx';
import { ListaMissoes } from './componentes/ListaMissoes.tsx';
import type { Conclusao, Vaga, ValoresFormulario } from './tipos.ts';

type Estado =
  | { tipo: 'carregando' }
  | { tipo: 'erro' }
  | { tipo: 'pronta'; vagas: Vaga[]; desatualizada: boolean };

type Motivo = 'salva' | 'excluida' | null;

type Formulario = {
  chave: number;
  vaga: Vaga | null;
  focarAoAbrir: boolean;
};

const MISSAO_VAZIA: ValoresFormulario = {
  titulo: '',
  empresa: '',
  link: '',
  prazo: '',
  status: 'salva',
};

function paraFormulario(vaga: Vaga): ValoresFormulario {
  return {
    titulo: vaga.titulo,
    empresa: vaga.empresa,
    link: vaga.link ?? '',
    prazo: vaga.prazo ?? '',
    status: vaga.status,
  };
}

function focar(id: string) {
  document.getElementById(id)?.focus();
}

function avisoListaDesatualizada(motivo: Motivo): string {
  if (motivo === 'salva') {
    return 'A missão foi salva, mas não foi possível atualizar a lista.';
  }
  if (motivo === 'excluida') {
    return 'A missão foi excluída, mas não foi possível atualizar a lista.';
  }
  return 'Não foi possível atualizar a lista.';
}

export function App() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });
  const [recarga, setRecarga] = useState<{ numero: number; motivo: Motivo }>({
    numero: 0,
    motivo: null,
  });
  const [inexistente, setInexistente] = useState(false);
  const [formulario, setFormulario] = useState<Formulario>({
    chave: 0,
    vaga: null,
    focarAoAbrir: false,
  });
  const [vagaParaExcluir, setVagaParaExcluir] = useState<Vaga | null>(null);
  const tituloListaRef = useRef<HTMLHeadingElement>(null);
  const vagaEmEdicao = formulario.vaga;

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

  function recarregar(motivo: Motivo) {
    setRecarga((atual) => ({ numero: atual.numero + 1, motivo }));
  }

  function abrirFormulario(vaga: Vaga | null, focarAoAbrir: boolean) {
    setFormulario((atual) => ({ chave: atual.chave + 1, vaga, focarAoAbrir }));
  }

  function tentarDeNovo() {
    setEstado((atual) =>
      atual.tipo === 'pronta' ? { ...atual, desatualizada: false } : { tipo: 'carregando' },
    );
    recarregar(recarga.motivo);
  }

  function editar(vaga: Vaga) {
    setInexistente(false);
    abrirFormulario(vaga, true);
  }

  function cancelar(vaga: Vaga) {
    abrirFormulario(null, false);
    focar(idBotaoEditar(vaga.id));
  }

  async function salvar(valores: ValoresFormulario) {
    setInexistente(false);
    const resultado = vagaEmEdicao
      ? await atualizarVaga(vagaEmEdicao.id, valores)
      : await criarVaga(valores);
    if (resultado.tipo !== 'invalida') {
      setInexistente(resultado.tipo === 'inexistente');
      recarregar(resultado.tipo === 'salva' ? 'salva' : null);
    }
    return resultado;
  }

  function concluir(conclusao: Conclusao) {
    if (vagaEmEdicao && conclusao === 'salva') {
      abrirFormulario(null, false);
      focar(idBotaoEditar(vagaEmEdicao.id));
    } else {
      abrirFormulario(null, true);
    }
  }

  function pedirExclusao(vaga: Vaga) {
    setInexistente(false);
    setVagaParaExcluir(vaga);
  }

  async function excluir(vaga: Vaga) {
    const resultado = await excluirVaga(vaga.id);
    setFormulario((atual) =>
      atual.vaga?.id === vaga.id
        ? { chave: atual.chave + 1, vaga: null, focarAoAbrir: false }
        : atual,
    );
    recarregar(resultado === 'excluida' ? 'excluida' : null);
  }

  function fecharExclusao(vaga: Vaga, concluida: boolean) {
    setVagaParaExcluir(null);
    if (concluida) {
      tituloListaRef.current?.focus();
    } else {
      focar(idBotaoExcluir(vaga.id));
    }
  }

  return (
    <main>
      <h1>ReQuest</h1>
      <div className="colunas">
        {inexistente && (
          <p role="alert" className="erro alerta">
            Esta missão não existe mais
          </p>
        )}
        <FormularioMissao
          key={formulario.chave}
          titulo={vagaEmEdicao ? 'Editar missão' : 'Nova missão'}
          textoBotao={vagaEmEdicao ? 'Salvar' : 'Criar missão'}
          valoresIniciais={vagaEmEdicao ? paraFormulario(vagaEmEdicao) : MISSAO_VAZIA}
          focarAoAbrir={formulario.focarAoAbrir}
          aoSalvar={salvar}
          aoConcluir={concluir}
          aoCancelar={vagaEmEdicao ? () => cancelar(vagaEmEdicao) : undefined}
        />
        <div className="missoes">
          <h2 ref={tituloListaRef} tabIndex={-1}>
            Missões
          </h2>
          {estado.tipo === 'carregando' && (
            <p role="status" className="painel">
              Carregando missões...
            </p>
          )}
          {estado.tipo === 'erro' && (
            <div role="alert" className="painel falha">
              <p>Não foi possível carregar as missões.</p>
              <button type="button" onClick={tentarDeNovo}>
                Tentar de novo
              </button>
            </div>
          )}
          {estado.tipo === 'pronta' && (
            <>
              {estado.desatualizada && (
                <div role="alert" className="painel aviso">
                  <p>{avisoListaDesatualizada(recarga.motivo)}</p>
                  <button type="button" onClick={tentarDeNovo}>
                    Tentar de novo
                  </button>
                </div>
              )}
              <ListaMissoes vagas={estado.vagas} aoEditar={editar} aoExcluir={pedirExclusao} />
            </>
          )}
        </div>
      </div>
      {vagaParaExcluir && (
        <DialogoExcluir vaga={vagaParaExcluir} aoExcluir={excluir} aoFechar={fecharExclusao} />
      )}
    </main>
  );
}
