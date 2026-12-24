CREATE TABLE IF NOT EXISTS vagas (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo       TEXT NOT NULL CHECK (btrim(titulo) <> ''),
  empresa      TEXT NOT NULL CHECK (btrim(empresa) <> ''),
  link         TEXT,
  prazo        DATE,
  status       TEXT NOT NULL DEFAULT 'salva'
               CHECK (status IN ('salva', 'enviada', 'entrevista', 'encerrada')),
  criada_em    TIMESTAMPTZ NOT NULL DEFAULT now(),
  status_desde TIMESTAMPTZ NOT NULL DEFAULT now()
);
