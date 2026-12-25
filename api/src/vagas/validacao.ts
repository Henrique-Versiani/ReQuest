export const STATUS = ['salva', 'enviada', 'entrevista', 'encerrada'] as const;

const ID_MAXIMO = 2_147_483_647;

export type Status = (typeof STATUS)[number];

export type DadosVaga = {
  titulo: string;
  empresa: string;
  link: string | null;
  prazo: string | null;
  status: Status;
};

export type Erros = Partial<Record<keyof DadosVaga | 'corpo', string>>;

export type Resultado =
  | { ok: true; dados: DadosVaga }
  | { ok: false; erros: Erros };

function limpar(valor: unknown): unknown {
  return typeof valor === 'string' ? valor.replaceAll('\0', '').trim() : valor;
}

function limparOpcional(valor: unknown): unknown {
  const limpo = limpar(valor);
  return limpo === undefined || limpo === '' ? null : limpo;
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function ehTextoPreenchido(valor: unknown): valor is string {
  return typeof valor === 'string' && valor !== '';
}

function ehLink(valor: unknown): valor is string {
  return typeof valor === 'string' && /^https?:\/\//i.test(valor) && URL.canParse(valor);
}

function ehData(valor: unknown): valor is string {
  if (typeof valor !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }
  const data = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor);
}

function ehStatus(valor: unknown): valor is Status {
  return STATUS.some((status) => status === valor);
}

export function validarId(texto: string): number | null {
  const id = Number(texto);
  return /^[1-9]\d*$/.test(texto) && id <= ID_MAXIMO ? id : null;
}

export function validarVaga(
  corpo: unknown,
  { statusObrigatorio = false }: { statusObrigatorio?: boolean } = {},
): Resultado {
  if (!ehObjeto(corpo)) {
    return { ok: false, erros: { corpo: 'Envie os dados da vaga em um objeto JSON' } };
  }

  const titulo = limpar(corpo.titulo);
  const empresa = limpar(corpo.empresa);
  const link = limparOpcional(corpo.link);
  const prazo = limparOpcional(corpo.prazo);
  const usarStatusPadrao = corpo.status === undefined && !statusObrigatorio;
  const status = usarStatusPadrao ? 'salva' : limpar(corpo.status);

  const erros: Erros = {};

  if (!ehTextoPreenchido(titulo)) {
    erros.titulo = 'Informe o título';
  }
  if (!ehTextoPreenchido(empresa)) {
    erros.empresa = 'Informe a empresa';
  }
  if (link !== null && !ehLink(link)) {
    erros.link = 'Informe um link que comece com http:// ou https://';
  }
  if (prazo !== null && !ehData(prazo)) {
    erros.prazo = 'Informe uma data válida no formato AAAA-MM-DD';
  }
  if (!ehStatus(status)) {
    erros.status = `Use um destes valores: ${STATUS.join(', ')}`;
  }

  if (Object.keys(erros).length > 0) {
    return { ok: false, erros };
  }

  return { ok: true, dados: { titulo, empresa, link, prazo, status } as DadosVaga };
}
