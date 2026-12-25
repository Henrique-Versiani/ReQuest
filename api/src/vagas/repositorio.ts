import { pool } from '../db.ts';
import type { DadosVaga } from './validacao.ts';

export type Vaga = DadosVaga & {
  id: number;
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

export async function criarVaga(dados: DadosVaga): Promise<Vaga> {
  const { rows } = await pool.query<Vaga>(
    `
    INSERT INTO vagas (titulo, empresa, link, prazo, status)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, titulo, empresa, link, prazo, status, criada_em, status_desde
    `,
    [dados.titulo, dados.empresa, dados.link, dados.prazo, dados.status],
  );
  return rows[0]!;
}
