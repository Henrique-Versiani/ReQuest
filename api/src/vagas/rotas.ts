import { Router } from 'express';
import { atualizarVaga, criarVaga, excluirVaga, listarVagas } from './repositorio.ts';
import { validarId, validarVaga } from './validacao.ts';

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

rotasVagas.put('/:id', async (req, res) => {
  const id = validarId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: 'Id inválido' });
    return;
  }
  const resultado = validarVaga(req.body, { statusObrigatorio: true });
  if (!resultado.ok) {
    res.status(400).json({ erros: resultado.erros });
    return;
  }
  const vaga = await atualizarVaga(id, resultado.dados);
  if (!vaga) {
    res.status(404).json({ erro: 'Vaga não encontrada' });
    return;
  }
  res.json(vaga);
});

rotasVagas.delete('/:id', async (req, res) => {
  const id = validarId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: 'Id inválido' });
    return;
  }
  if (!(await excluirVaga(id))) {
    res.status(404).json({ erro: 'Vaga não encontrada' });
    return;
  }
  res.status(204).end();
});
