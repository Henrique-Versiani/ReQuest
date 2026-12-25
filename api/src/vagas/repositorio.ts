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

export async function atualizarVaga(id: number, dados: DadosVaga): Promise<Vaga | null> {
  const { rows } = await pool.query<Vaga>(
    `
    UPDATE vagas
    SET titulo = $1,
        empresa = $2,
        link = $3,
        prazo = $4,
        status = $5,
        status_desde = CASE WHEN status IS DISTINCT FROM $5 THEN now() ELSE status_desde END
    WHERE id = $6
    RETURNING id, titulo, empresa, link, prazo, status, criada_em, status_desde
    `,
    [dados.titulo, dados.empresa, dados.link, dados.prazo, dados.status, id],
  );
  return rows[0] ?? null;
}

export async function excluirVaga(id: number): Promise<boolean> {
  const { rowCount } = await pool.query('DELETE FROM vagas WHERE id = $1', [id]);
  return rowCount === 1;
}
