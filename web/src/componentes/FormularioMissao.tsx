import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  FASES,
  type Conclusao,
  type Erros,
  type ResultadoSalvar,
  type ValoresFormulario,
} from '../tipos.ts';

type Props = {
  titulo: string;
  textoBotao: string;
  valoresIniciais: ValoresFormulario;
  focarAoAbrir: boolean;
  aoSalvar: (valores: ValoresFormulario) => Promise<ResultadoSalvar>;
  aoConcluir: (conclusao: Conclusao) => void;
  aoCancelar?: () => void;
};

type CampoProps = {
  id: string;
  rotulo: string;
  erro: string | undefined;
  children: ReactNode;
};

function Campo({ id, rotulo, erro, children }: CampoProps) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {erro && (
        <p id={`${id}-erro`} className="erro">
          {erro}
        </p>
      )}
    </div>
  );
}

function lerValores(formulario: HTMLFormElement): ValoresFormulario {
  const valores = Object.fromEntries(new FormData(formulario)) as ValoresFormulario;
  const prazo = formulario.elements.namedItem('prazo') as HTMLInputElement;
  return prazo.validity.badInput ? { ...valores, prazo: 'incompleto' } : valores;
}

export function FormularioMissao({
  titulo,
  textoBotao,
  valoresIniciais,
  focarAoAbrir,
  aoSalvar,
  aoConcluir,
  aoCancelar,
}: Props) {
  const idBase = useId();
  const formularioRef = useRef<HTMLFormElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const [erros, setErros] = useState<Erros>({});
  const [falhou, setFalhou] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (focarAoAbrir) {
      formularioRef.current?.querySelector<HTMLElement>('[name="titulo"]')?.focus();
    }
  }, [focarAoAbrir]);

  useEffect(() => {
    formularioRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [erros]);

  useEffect(() => {
    if (falhou) {
      botaoRef.current?.focus();
    }
  }, [falhou]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const valores = lerValores(evento.currentTarget);

    setErros({});
    setFalhou(false);
    setEnviando(true);

    try {
      const resultado = await aoSalvar(valores);
      if (resultado.tipo === 'invalida') {
        setErros(resultado.erros);
      } else if (formularioRef.current) {
        aoConcluir(resultado.tipo);
      }
    } catch {
      setFalhou(true);
    } finally {
      setEnviando(false);
    }
  }

  function campo(nome: keyof ValoresFormulario) {
    const id = `${idBase}-${nome}`;
    return {
      id,
      name: nome,
      defaultValue: valoresIniciais[nome],
      'aria-invalid': erros[nome] ? true : undefined,
      'aria-describedby': erros[nome] ? `${id}-erro` : undefined,
    };
  }

  return (
    <form
      ref={formularioRef}
      className="formulario"
      aria-labelledby={`${idBase}-cabecalho`}
      noValidate
      onSubmit={enviar}
    >
      <h2 id={`${idBase}-cabecalho`}>{titulo}</h2>
      <Campo id={`${idBase}-titulo`} rotulo="Título (obrigatório)" erro={erros.titulo}>
        <input type="text" {...campo('titulo')} />
      </Campo>
      <Campo id={`${idBase}-empresa`} rotulo="Empresa (obrigatório)" erro={erros.empresa}>
        <input type="text" {...campo('empresa')} />
      </Campo>
      <Campo id={`${idBase}-link`} rotulo="Link" erro={erros.link}>
        <input type="url" {...campo('link')} />
      </Campo>
      <Campo id={`${idBase}-prazo`} rotulo="Prazo" erro={erros.prazo}>
        <input type="date" {...campo('prazo')} />
      </Campo>
      <Campo id={`${idBase}-status`} rotulo="Fase" erro={erros.status}>
        <select {...campo('status')}>
          {Object.entries(FASES).map(([status, fase]) => (
            <option key={status} value={status}>
              {fase}
            </option>
          ))}
        </select>
      </Campo>
      {falhou && (
        <p role="alert" className="erro alerta">
          Não foi possível salvar a missão. Tente de novo em instantes.
        </p>
      )}
      <div className="botoes">
        <button ref={botaoRef} type="submit" className="principal" disabled={enviando}>
          {enviando ? 'Salvando...' : textoBotao}
        </button>
        {aoCancelar && (
          <button type="button" onClick={aoCancelar} disabled={enviando}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
