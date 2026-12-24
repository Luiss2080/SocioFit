/**
 * Paletas clara y oscura. Los colores de superficie y texto también están en `global.css` como
 * variables (`--fondo`, `--tinta`…), que Tailwind usa en `bg-fondo`, `text-tinta`, etc.: así las
 * clases cambian solas con el tema. Esta copia en JS es para lo que no admite clases (íconos,
 * SVG, interruptores) y una prueba comprueba que ambas copias coinciden.
 */
import { useColorScheme } from 'nativewind';

import { colores } from '../theme';

export type Paleta = {
  fondo: string;
  superficie: string;
  tinta: string;
  gris: string;
  linea: string;
  marcaSuave: string;
  /** Texto e íconos de marca sobre fondo claro u oscuro. */
  acento: string;
  exitoSuave: string;
  alertaSuave: string;
  peligroSuave: string;
  avisoSuave: string;
  /** Colores de estado que se leen bien sobre la superficie. */
  alerta: string;
  exito: string;
  peligro: string;
  aviso: string;
  /** Pista apagada de interruptores y barras. */
  pista: string;
};

export const PALETAS: Record<'claro' | 'oscuro', Paleta> = {
  claro: {
    fondo: '#F1F5F9',
    superficie: '#FFFFFF',
    tinta: '#0F172A',
    gris: '#64748B',
    linea: '#E2E8F0',
    marcaSuave: '#fee2e2',
    acento: '#b91c1c',
    exitoSuave: '#DCFCE7',
    alertaSuave: '#FFEDD5',
    peligroSuave: '#FFE4E6',
    avisoSuave: '#FEF3C7',
    alerta: colores.alerta,
    exito: colores.exito,
    peligro: colores.peligro,
    aviso: colores.aviso,
    pista: '#CBD5E1',
  },
  oscuro: {
    fondo: '#0B1220',
    superficie: '#131C2E',
    tinta: '#F1F5F9',
    gris: '#94A3B8',
    linea: '#273247',
    marcaSuave: '#4c1d1d',
    acento: '#fca5a5',
    exitoSuave: '#0F3A24',
    alertaSuave: '#43260F',
    peligroSuave: '#4A1A1A',
    avisoSuave: '#422F0A',
    alerta: '#FB923C',
    exito: '#4ADE80',
    peligro: '#FB7185',
    aviso: '#FBBF24',
    pista: '#334155',
  },
};

/** Variables CSS de `global.css` y la clave de la paleta de la que salen. */
export const VARIABLES: Record<string, keyof Paleta> = {
  '--fondo': 'fondo',
  '--superficie': 'superficie',
  '--tinta': 'tinta',
  '--gris': 'gris',
  '--linea': 'linea',
  '--marca-suave': 'marcaSuave',
  '--acento': 'acento',
  '--exito-suave': 'exitoSuave',
  '--alerta-suave': 'alertaSuave',
  '--peligro-suave': 'peligroSuave',
  '--aviso-suave': 'avisoSuave',
};

/** «#0B1220» → «11 18 32», el formato de las variables CSS. */
export function rgbDe(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

const ACTIVAS = { claro: { ...PALETAS.claro, oscuro: false }, oscuro: { ...PALETAS.oscuro, oscuro: true } } as const;

/** La paleta del tema activo (claro u oscuro); el objeto es estable mientras no cambie el tema. */
export function usePaleta(): Paleta & { oscuro: boolean } {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? ACTIVAS.oscuro : ACTIVAS.claro;
}
