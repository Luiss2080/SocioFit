/** Notificaciones de la campana, calculadas desde los datos (sin servidor). Lógica pura con pruebas. */
export type AvisoApp = {
  /** Clave estable: si cambia el dato, cambia la clave y el aviso vuelve a quedar sin leer. */
  clave: string;
  titulo: string;
  texto: string;
  icono: 'time' | 'close-circle' | 'walk' | 'snow' | 'chatbox-ellipses' | 'trending-down';
  tono: 'alerta' | 'marca' | 'aviso' | 'exito' | 'peligro';
  ruta: string;
};

export type DatosAvisos = {
  hoy: string;
  porVencer: { id: number; nombre: string; hasta: string }[];
  vencidosSemana: number;
  inactivos: number;
  congeladasLargas: { id: number; nombre: string; dias: number }[];
  reclamos: { id: number; tema: string; estado: string; actualizado_en: string; nota: string | null }[];
  renovacionMesAnterior: number | null;
  avisarVencimientos: boolean;
  avisarInactivos: boolean;
};

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function generarAvisos(d: DatosAvisos): AvisoApp[] {
  const avisos: AvisoApp[] = [];
  if (d.avisarVencimientos && d.porVencer.length) {
    const nombres = d.porVencer.slice(0, 3).map((s) => s.nombre.split(' ')[0]).join(', ');
    avisos.push({ clave: `vencen:${d.hoy}:${d.porVencer.length}`, titulo: `${plural(d.porVencer.length, 'membresía vence', 'membresías vencen')} esta semana`, texto: `${nombres}${d.porVencer.length > 3 ? ' y otros' : ''}: cobra la renovación a tiempo.`, icono: 'time', tono: 'aviso', ruta: '/membresias-y-vencimientos?filtro=por_vencer' });
  }
  if (d.avisarVencimientos && d.vencidosSemana) {
    avisos.push({ clave: `vencidos:${d.hoy}:${d.vencidosSemana}`, titulo: `${plural(d.vencidosSemana, 'membresía venció', 'membresías vencieron')} en los últimos 7 días`, texto: 'Todavía no renovaron. Escríbeles antes de que se olviden.', icono: 'close-circle', tono: 'peligro', ruta: '/membresias-y-vencimientos?filtro=vencida' });
  }
  if (d.avisarInactivos && d.inactivos) {
    avisos.push({ clave: `inactivos:${d.hoy}:${d.inactivos}`, titulo: `${plural(d.inactivos, 'socio dejó', 'socios dejaron')} de venir`, texto: 'Pasaron el plazo sin asistir con su plan vigente. Contáctalos antes de que se den de baja.', icono: 'walk', tono: 'alerta', ruta: '/alerta-inactividad' });
  }
  for (const c of d.congeladasLargas) {
    avisos.push({ clave: `congelada:${c.id}:${Math.floor(c.dias / 15)}`, titulo: `${c.nombre} lleva ${c.dias} días congelado`, texto: 'Pregúntale si ya vuelve a entrenar y descongela su membresía.', icono: 'snow', tono: 'marca', ruta: `/socio/${c.id}` });
  }
  if (d.renovacionMesAnterior != null && d.renovacionMesAnterior < 60) {
    avisos.push({ clave: `renovacion:${d.hoy.slice(0, 7)}`, titulo: `Renovó el ${d.renovacionMesAnterior} % el mes pasado`, texto: 'Revisa quiénes no renovaron y prueba con un mensaje de recuperación.', icono: 'trending-down', tono: 'alerta', ruta: '/indicador-renovacion' });
  }
  for (const r of d.reclamos) {
    if (r.estado !== 'abierto' && r.nota) {
      avisos.push({ clave: `reclamo:${r.id}:${r.estado}:${r.actualizado_en}`, titulo: r.estado === 'resuelto' ? 'Reclamo resuelto' : 'Reclamo en revisión', texto: `${r.tema}: ${r.nota}`, icono: 'chatbox-ellipses', tono: r.estado === 'resuelto' ? 'exito' : 'marca', ruta: '/reclamos' });
    }
  }
  return avisos;
}
