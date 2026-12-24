/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { TipoPlan } from './membresias';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  organizacion: string;
  /** Código del carnet, para la cuenta de socio. */
  socio?: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'socio123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'carla', clave: CLAVE_DEMO, nombre: 'Carla Méndez', rol: 'dueno', organizacion: 'demo', etiqueta: 'Carla', detalle: 'Dueña', icono: 'barbell' },
  { usuario: 'diego', clave: CLAVE_DEMO, nombre: 'Diego Rivero', rol: 'recepcion', organizacion: 'demo', etiqueta: 'Diego', detalle: 'Recepción', icono: 'qr-code' },
  { usuario: 'sofia', clave: CLAVE_DEMO, nombre: 'Sofía Áñez', rol: 'socio', organizacion: 'demo', socio: 'S0003', etiqueta: 'Sofía', detalle: 'Socia', icono: 'id-card' },
  { usuario: 'tomas', clave: CLAVE_DEMO, nombre: 'Tomás Vaca', rol: 'dueno', organizacion: 'vacia', etiqueta: 'Tomás', detalle: 'Sin socios', icono: 'sparkles' },
];

/** Nombre de cada gimnasio de demostración. */
export const ORGANIZACIONES_DEMO: Record<string, string> = { demo: 'Centro Fitness Palmeras', vacia: 'Box Norte' };

export type PlanDemo = { nombre: string; tipo: TipoPlan; precio: number; dias: number; clases: number | null; descripcion: string };

export const PLANES_DEMO: PlanDemo[] = [
  { nombre: 'Mensual libre', tipo: 'mensual', precio: 250, dias: 30, clases: null, descripcion: 'Sala de máquinas y clases grupales todos los días.' },
  { nombre: 'Trimestral', tipo: 'trimestral', precio: 650, dias: 90, clases: null, descripcion: 'Tres meses con descuento y una evaluación física.' },
  { nombre: 'Paquete 12 clases', tipo: 'clases', precio: 300, dias: 60, clases: 12, descripcion: 'Doce clases de funcional, spinning o yoga en dos meses.' },
  { nombre: 'Anual', tipo: 'anual', precio: 2200, dias: 365, clases: null, descripcion: 'Un año completo con dos congelamientos sin costo.' },
];

const NOMBRES = ['Ana', 'Carlos', 'Sofía', 'Jorge', 'Mariela', 'Rodrigo', 'Paola', 'Fernando', 'Gabriela', 'Luis', 'Camila', 'Diego', 'Verónica', 'Álvaro', 'Natalia', 'Sergio', 'Lorena', 'Pablo', 'Andrea', 'Raúl', 'Silvia', 'Mauricio', 'Carolina', 'Hugo', 'Fabiola', 'Iván', 'Claudia', 'Ronald', 'Patricia', 'Edwin'];
const APELLIDOS = ['Rojas', 'Vaca', 'Justiniano', 'Mamani', 'Quispe', 'Suárez', 'Gutiérrez', 'Flores', 'Peña', 'Áñez', 'Montaño', 'Rivero', 'Cuéllar', 'Arteaga', 'Salvatierra', 'Chávez', 'Ortiz', 'Terceros', 'Mercado', 'Velasco'];
const OBJETIVOS = ['Bajar de peso', 'Ganar masa muscular', 'Mejorar la resistencia', 'Salud y bienestar', 'Preparación deportiva', null];

/** Generador repetible (misma semilla, mismos datos) para que las capturas no cambien. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Perfil de cada socio de demostración: plan (índice de PLANES_DEMO), cuándo vence respecto de hoy,
 * cada cuántos días viene y hace cuánto vino por última vez. Así hay socios al día, por vencer,
 * vencidos, congelados, inactivos y renovados.
 */
export type SocioDemo = {
  codigo: string;
  nombre: string;
  telefono: string;
  objetivo: string | null;
  plan: number;
  /** Días que faltan para vencer (negativo = venció hace tantos días). */
  vence: number;
  /** Días desde la última asistencia (null = nunca vino). */
  ultima: number | null;
  /** Asistencias por semana. */
  frecuencia: number;
  congelada: boolean;
  /** Tuvo una membresía anterior que renovó. */
  renovo: boolean;
  favorito: boolean;
};

export function sociosDemo(cantidad: number, semilla: number): SocioDemo[] {
  const azar = aleatorio(semilla);
  const usados = new Set<string>(['Sofía Áñez']);
  const lista: SocioDemo[] = [];
  const perfiles: Pick<SocioDemo, 'vence' | 'ultima' | 'congelada'>[] = [
    { vence: 18, ultima: 0, congelada: false },
    { vence: 3, ultima: 1, congelada: false },
    { vence: 25, ultima: 14, congelada: false },
    { vence: -4, ultima: 9, congelada: false },
    { vence: 40, ultima: 2, congelada: true },
    { vence: 6, ultima: 21, congelada: false },
    { vence: 12, ultima: 1, congelada: false },
    { vence: -15, ultima: 20, congelada: false },
  ];
  for (let i = 1; lista.length < cantidad; i++) {
    const nombre = i === 3 ? 'Sofía Áñez' : `${NOMBRES[Math.floor(azar() * NOMBRES.length)]} ${APELLIDOS[Math.floor(azar() * APELLIDOS.length)]}`;
    if (i !== 3 && usados.has(nombre)) continue;
    usados.add(nombre);
    const p = i === 3 ? { vence: 5, ultima: 0, congelada: false } : perfiles[Math.floor(azar() * perfiles.length)];
    const ajuste = Math.floor(azar() * 6) - 2;
    lista.push({
      codigo: `S${String(i).padStart(4, '0')}`,
      nombre,
      telefono: `7${Math.floor(1000000 + azar() * 8999999)}`,
      objetivo: OBJETIVOS[Math.floor(azar() * OBJETIVOS.length)],
      plan: i === 3 ? 0 : [0, 0, 0, 1, 1, 2, 2, 3][Math.floor(azar() * 8)],
      vence: p.vence + ajuste,
      ultima: azar() < 0.07 && i !== 3 ? null : p.ultima == null ? null : Math.max(0, p.ultima + (p.ultima > 5 ? ajuste : 0)),
      frecuencia: 1 + Math.floor(azar() * 4),
      congelada: p.congelada,
      renovo: azar() < 0.55,
      favorito: azar() < 0.12,
    });
  }
  return lista;
}
