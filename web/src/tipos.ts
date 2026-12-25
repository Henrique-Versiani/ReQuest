export type Status = 'salva' | 'enviada' | 'entrevista' | 'encerrada';

export type Vaga = {
  id: number;
  titulo: string;
  empresa: string;
  link: string | null;
  prazo: string | null;
  status: Status;
  criada_em: string;
  status_desde: string;
};

export const FASES: Record<Status, string> = {
  salva: 'Salva',
  enviada: 'Enviada',
  entrevista: 'Entrevista',
  encerrada: 'Encerrada',
};

export type ValoresFormulario = {
  titulo: string;
  empresa: string;
  link: string;
  prazo: string;
  status: Status;
};

export type Erros = Partial<Record<keyof ValoresFormulario, string>>;

export type Conclusao = 'salva' | 'inexistente';

export type ResultadoSalvar = { tipo: Conclusao } | { tipo: 'invalida'; erros: Erros };
