import type { Status } from '../tipos.ts';

const TINTA = '#';
const MIOLO = 'o';

const DESENHOS: Record<Status, string[]> = {
  salva: [
    '................',
    '...##########...',
    '...#oooooooo#...',
    '...#oooooooo#...',
    '...#oooooooo#...',
    '...#oooooooo#...',
    '...#oooooooo#...',
    '...#oooooooo#...',
    '...#oooooooo#...',
    '...#oooooooo#...',
    '...#oooo#ooo#...',
    '...#ooo###oo#...',
    '...#oo#...#o#...',
    '...#o#.....##...',
    '...##.......#...',
    '................',
  ],
  enviada: [
    '................',
    '................',
    '.##############.',
    '.##oooooooooo##.',
    '.#o#oooooooo#o#.',
    '.#oo#oooooo#oo#.',
    '.#ooo#oooo#ooo#.',
    '.#oooo#oo#oooo#.',
    '.#ooooo##ooooo#.',
    '.#oooooooooooo#.',
    '.#oooooooooooo#.',
    '.#oooooooooooo#.',
    '.##############.',
    '................',
    '................',
    '................',
  ],
  entrevista: [
    '................',
    '.##############.',
    '.#oooooooooooo#.',
    '.#oooooooooooo#.',
    '.#oo########oo#.',
    '.#oooooooooooo#.',
    '.#oo#####ooooo#.',
    '.#oooooooooooo#.',
    '.#oooooooooooo#.',
    '.####oo########.',
    '....#oo#........',
    '....#o#.........',
    '....##..........',
    '................',
    '................',
    '................',
  ],
  encerrada: [
    '................',
    '................',
    '.##############.',
    '.#oooooooooooo#.',
    '.#oooooooooooo#.',
    '.##############.',
    '..#oooooooooo#..',
    '..#ooo####ooo#..',
    '..#oooooooooo#..',
    '..#oooooooooo#..',
    '..#oooooooooo#..',
    '..#oooooooooo#..',
    '..############..',
    '................',
    '................',
    '................',
  ],
};

function tracar(desenho: string[], cor: string): string {
  return desenho
    .flatMap((linha, y) =>
      [...linha].map((pixel, x) => (pixel === cor ? `M${x} ${y}h1v1h-1z` : '')),
    )
    .join('');
}

type Props = {
  status: Status;
};

export function IconeFase({ status }: Props) {
  const desenho = DESENHOS[status];

  return (
    <svg
      className="icone-fase"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path className="miolo" d={tracar(desenho, MIOLO)} />
      <path className="tinta" d={tracar(desenho, TINTA)} />
    </svg>
  );
}
