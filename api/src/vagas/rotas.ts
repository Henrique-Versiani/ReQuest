import { Router } from 'express';
import { listarVagas } from './repositorio.ts';

export const rotasVagas = Router();

rotasVagas.get('/', async (_req, res) => {
  res.json(await listarVagas());
});
