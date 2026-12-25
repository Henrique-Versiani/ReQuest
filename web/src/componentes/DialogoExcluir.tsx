import { useEffect, useId, useRef, useState, type SyntheticEvent } from 'react';
import type { Vaga } from '../tipos.ts';

type Props = {
  vaga: Vaga;
  aoExcluir: (vaga: Vaga) => Promise<void>;
  aoFechar: (vaga: Vaga, concluida: boolean) => void;
};

const CONCLUIDA = 'concluida';

export function DialogoExcluir({ vaga, aoExcluir, aoFechar }: Props) {
  const idBase = useId();
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const cancelarRef = useRef<HTMLButtonElement>(null);
  const excluirRef = useRef<HTMLButtonElement>(null);
  const [falhou, setFalhou] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    if (!dialogoRef.current?.open) {
      dialogoRef.current?.showModal();
      cancelarRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (falhou) {
      excluirRef.current?.focus();
    }
  }, [falhou]);

  async function excluir() {
    setFalhou(false);
    setExcluindo(true);
    try {
      await aoExcluir(vaga);
      dialogoRef.current?.close(CONCLUIDA);
    } catch {
      setFalhou(true);
      setExcluindo(false);
    }
  }

  function impedirDuranteExclusao(evento: SyntheticEvent) {
    if (excluindo) {
      evento.preventDefault();
    }
  }

  return (
    <dialog
      ref={dialogoRef}
      className="dialogo"
      aria-labelledby={`${idBase}-titulo`}
      aria-describedby={`${idBase}-descricao`}
      onCancel={impedirDuranteExclusao}
      onClose={(evento) => aoFechar(vaga, evento.currentTarget.returnValue === CONCLUIDA)}
    >
      <h2 id={`${idBase}-titulo`}>Excluir missão?</h2>
      <p id={`${idBase}-descricao`}>
        A missão <strong>{vaga.titulo}</strong> será excluída. Não dá para desfazer.
      </p>
      {falhou && (
        <p role="alert" className="erro alerta">
          Não foi possível excluir a missão. Tente de novo em instantes.
        </p>
      )}
      <div className="botoes">
        <button
          ref={cancelarRef}
          type="button"
          onClick={() => dialogoRef.current?.close()}
          disabled={excluindo}
        >
          Cancelar
        </button>
        <button
          ref={excluirRef}
          type="button"
          className="perigo"
          onClick={excluir}
          disabled={excluindo}
        >
          {excluindo ? 'Excluindo...' : 'Excluir'}
        </button>
      </div>
    </dialog>
  );
}
