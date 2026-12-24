import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { useSesion } from '../../auth';
import { alternarFavorito, borrarSocio, type SocioResumen } from '../../db/socios';
import { useDialogos } from '../ui';

/** Menú de acciones de un socio (hoja inferior): ficha, carnet, renovar, favorito, editar y borrar. */
export function useMenuSocio(alCambiar: () => void | Promise<void>) {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();

  const borrar = useCallback(
    async (s: SocioResumen) => {
      const ok = await confirmar({ titulo: `¿Borrar a ${s.nombre}?`, mensaje: 'Se borran también su foto, membresías, asistencias, pagos y contactos. Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true });
      if (!ok) return false;
      await borrarSocio(db, s.id);
      await alCambiar();
      toast({ texto: `${s.nombre} fue borrado`, icono: 'trash' });
      return true;
    },
    [db, confirmar, toast, alCambiar],
  );

  const menu = useCallback(
    (s: SocioResumen) => {
      opciones(s.nombre, [
        { icono: 'person', texto: 'Ver ficha', onPress: () => router.push(`/socio/${s.id}`) },
        { icono: 'id-card', texto: 'Ver carnet', detalle: 'QR para el ingreso', onPress: () => router.push(`/carnet?id=${s.id}`) },
        ...(puede('cobrar') ? [{ icono: 'refresh-circle' as const, texto: s.m_id ? 'Renovar membresía' : 'Asignar plan', onPress: () => router.push(`/renovar/${s.id}`) }] : []),
        {
          icono: s.favorito ? ('star' as const) : ('star-outline' as const),
          texto: s.favorito ? 'Quitar de favoritos' : 'Marcar como favorito',
          onPress: async () => {
            await alternarFavorito(db, s.id);
            await alCambiar();
            toast({ texto: s.favorito ? 'Quitado de favoritos' : 'Agregado a favoritos', icono: 'star', accion: { texto: 'Deshacer', onPress: async () => { await alternarFavorito(db, s.id); await alCambiar(); } } });
          },
        },
        ...(puede('editar_socio') ? [{ icono: 'create' as const, texto: 'Editar datos', onPress: () => router.push(`/socio-form?id=${s.id}`) }] : []),
        ...(puede('borrar_socio') ? [{ icono: 'trash' as const, texto: 'Borrar socio', peligro: true, onPress: () => void borrar(s) }] : []),
      ]);
    },
    [db, puede, opciones, toast, alCambiar, borrar],
  );

  return Object.assign(menu, { borrar });
}
