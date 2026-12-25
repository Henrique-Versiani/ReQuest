import { Router } from 'express';
import { criarVaga, listarVagas } from './repositorio.ts';
import { validarVaga } from './validacao.ts';

export const rotasVagas = Router();

rotasVagas.get('/', async (_req, res) => {
  res.json(await listarVagas());
});

rotasVagas.post('/', async (req, res) => {
  const resultado = validarVaga(req.body);
  if (!resultado.ok) {
    res.status(400).json({ erros: resultado.erros });
    return;
  }
  res.status(201).json(await criarVaga(resultado.dados));
});
