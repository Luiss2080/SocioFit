/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'qr-code' | 'calendar' | 'walk' | 'stats-chart' | 'people'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'ingreso',
    titulo: 'Ingreso con QR',
    icono: 'qr-code',
    preguntas: [
      { pregunta: '¿Necesito internet para registrar la asistencia?', respuesta: 'No. Los socios, sus membresías y la firma de cada carnet están en el teléfono: la recepción valida en menos de un segundo aunque no haya señal.' },
      { pregunta: '¿Y si la cámara no funciona o no di permiso?', respuesta: 'Toca «Escribir código» en el escáner y escribe el código del carnet (por ejemplo S0012). Se valida igual que con la cámara. En el navegador siempre se usa el ingreso manual.' },
      { pregunta: '¿Por qué una segunda lectura no suma otra asistencia?', respuesta: 'Dos lecturas en la misma hora cuentan una vez: si el socio pasa el carnet dos veces seguidas, la app lo avisa y no duplica la asistencia.' },
      { pregunta: '¿Qué significa cada color?', respuesta: 'Verde: puede pasar. Rojo oscuro: ya está registrado en esta hora. Naranja: membresía congelada, sin clases o que todavía no empieza. Rosa: vencida, sin membresía, carnet de otro gimnasio o código desconocido.' },
    ],
  },
  {
    clave: 'membresias',
    titulo: 'Membresías y vencimientos',
    icono: 'calendar',
    preguntas: [
      { pregunta: 'Si un socio renueva antes de vencer, ¿pierde días?', respuesta: 'No. Renovar antes extiende desde el vencimiento actual: el plan nuevo empieza el día siguiente a que termine el que tiene.' },
      { pregunta: '¿Qué pasa al congelar una membresía?', respuesta: 'El socio no puede entrar mientras está congelada y no aparece como inactivo. Al descongelarla, el vencimiento se corre los días que estuvo congelada.' },
      { pregunta: '¿Cómo funcionan los planes por clases?', respuesta: 'Cada asistencia descuenta una clase. Cuando se usan todas, el carnet avisa «Sin clases disponibles» aunque la fecha siga vigente.' },
    ],
  },
  {
    clave: 'inactivos',
    titulo: 'Inactivos y recuperación',
    icono: 'walk',
    preguntas: [
      { pregunta: '¿Cuándo un socio aparece como inactivo?', respuesta: 'Cuando pasa el plazo sin venir (10 días por defecto, lo cambias en Inactivos). Un plan vencido o congelado no alerta: para esos está Vencimientos.' },
      { pregunta: '¿Cómo le escribo?', respuesta: 'Toca «Escribir» en un inactivo: se abre WhatsApp con un mensaje sugerido que puedes cambiar, y el contacto queda anotado para seguir el resultado.' },
      { pregunta: '¿Por qué me pide esperar para volver a escribir?', respuesta: 'No se sugiere repetir antes de siete días: escribir todos los días cansa al socio. Si es necesario, puedes escribir igual.' },
    ],
  },
  {
    clave: 'indicador',
    titulo: 'Indicador e informes',
    icono: 'stats-chart',
    preguntas: [
      { pregunta: '¿Cómo se calcula el porcentaje de renovación?', respuesta: 'De las membresías que vencieron en el mes, cuántas tienen una nueva después. Si en el mes no venció ninguna, no se calcula el porcentaje (no se divide entre cero).' },
      { pregunta: '¿Puedo sacar los datos en una planilla?', respuesta: 'Sí. En Informes descarga el CSV de socios, asistencias o pagos, o el PDF con los gráficos del período.' },
    ],
  },
  {
    clave: 'equipo',
    titulo: 'Equipo y cuentas',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Qué puede hacer recepción?', respuesta: 'Escanea carnets, da de alta y edita socios, cobra renovaciones y escribe a los inactivos. No borra socios, no anula pagos, no cambia planes ni ve los informes: eso queda para el dueño.' },
      { pregunta: '¿Qué ve un socio con su cuenta?', respuesta: 'Su carnet digital con el QR, su membresía, sus asistencias y sus pagos. No ve datos de otros socios.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Pídele al dueño del gimnasio que te ponga una nueva desde Equipo. Si eres el dueño, crea una cuenta nueva y restaura tu respaldo.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
