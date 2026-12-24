import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pool } from './db.ts';

const caminho = join(import.meta.dirname, '../db/schema.sql');

try {
  await pool.query(await readFile(caminho, 'utf8'));
  console.log('Tabela vagas pronta.');
} finally {
  await pool.end();
}
