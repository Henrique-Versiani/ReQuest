import { app } from './app.ts';

const porta = Number(process.env.API_PORT || 3000);

app.listen(porta, '127.0.0.1', (erro) => {
  if (erro) {
    throw erro;
  }
  console.log(`API em http://127.0.0.1:${porta}`);
});
