import express, { type ErrorRequestHandler } from 'express';
import { rotasVagas } from './vagas/rotas.ts';

export const app = express();

app.use(express.json());

app.use('/api/vagas', rotasVagas);

app.use((_req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

const tratarErro: ErrorRequestHandler = (erro, _req, res, next) => {
  if (res.headersSent) {
    next(erro);
    return;
  }
  if (erro.status >= 400 && erro.status < 500) {
    res.status(erro.status).json({ erro: 'Requisição inválida' });
    return;
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno' });
};

app.use(tratarErro);
