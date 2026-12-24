import pg from 'pg';

function variavel(nome: string): string {
  const valor = process.env[nome];
  if (!valor) {
    throw new Error(`Defina ${nome} no arquivo .env`);
  }
  return valor;
}

pg.types.setTypeParser(pg.types.builtins.DATE, (valor) => valor);

export const pool = new pg.Pool({
  host: '127.0.0.1',
  port: Number(process.env.POSTGRES_PORT || 5432),
  user: variavel('POSTGRES_USER'),
  password: variavel('POSTGRES_PASSWORD'),
  database: variavel('POSTGRES_DB'),
});

pool.on('error', (erro) => {
  console.error('Conexão com o banco perdida:', erro.message);
});
