import { pool } from '../db.ts';

export type Status = 'salva' | 'enviada' | 'entrevista' | 'encerrada';

export type Vaga = {
  id: number;
  titulo: string;
  empresa: string;
  link: string | null;
  prazo: string | null;
  status: Status;
  criada_em: Date;
  status_desde: Date;
};

export async function listarVagas(): Promise<Vaga[]> {
  const { rows } = await pool.query<Vaga>(`
    SELECT id, titulo, empresa, link, prazo, status, criada_em, status_desde
    FROM vagas
    ORDER BY (status = 'encerrada'), prazo ASC NULLS LAST, id DESC
  `);
  return rows;
}
