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
