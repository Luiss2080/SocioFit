import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { CabeceraFicha, DatosPersonales } from '../../src/components/socios/CabeceraFicha';
import { SeccionContactos, SeccionMembresias, SeccionPagos } from '../../src/components/socios/Secciones';
import { useMenuSocio } from '../../src/components/socios/useMenuSocio';
import { useRecibo } from '../../src/components/socios/useRecibo';
import { Aparece, Aviso, BotonRedondo, Cargando, EncabezadoApp, Pantalla, useDialogos } from '../../src/components/ui';
import { listarContactos, type Contacto } from '../../src/db/asistencias';
import { anularMembresia, anularPago, descongelar, listarPagos, membresiasDeSocio, restaurarPago, type Membresia, type Pago } from '../../src/db/membresias';
import { obtenerSocio, type SocioResumen } from '../../src/db/socios';
import { fechaCorta, sumarDias } from '../../src/lib/fechas';
import { hoyISO } from '../../src/lib/format';
import { estadoMembresia } from '../../src/lib/membresias';
import { useDiseno } from '../../src/ui/diseno';
import { imagenes } from '../../src/ui/imagenes';

type Datos = { socio: SocioResumen; membresias: Membresia[]; pagos: Pago[]; contactos: Contacto[]; mes: number };

/** Ficha del socio: foto, estado, carnet, renovar, congelar, membresías, pagos con recibo, contactos y datos. */
export default function FichaSocio() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const recibo = useRecibo();
  const [datos, setDatos] = useState<Datos | null | undefined>(undefined);

  const cargar = useCallback(async () => {
    const socio = await obtenerSocio(db, Number(id));
    if (!socio) return setDatos(null);
    const [membresias, pagos, contactos, mes] = await Promise.all([
      membresiasDeSocio(db, socio.id),
      listarPagos(db, { socioId: socio.id, limite: 20 }),
      listarContactos(db, socio.id),
      db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM asistencias WHERE socio_id = ? AND fecha >= ?', socio.id, sumarDias(hoyISO(), -29)),
    ]);
    setDatos({ socio, membresias, pagos, contactos, mes: mes?.n ?? 0 });
  }, [db, id]);
  const menu = useMenuSocio(cargar);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/socios'));
  if (datos === undefined) return <Pantalla encabezado={<EncabezadoApp titulo="Socio" onAtras={volver} />}><Cargando filas={4} /></Pantalla>;
  if (!datos) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Socio" onAtras={volver} />}>
        <Aviso titulo="Este socio ya no existe" mensaje="Puede que lo hayan borrado." imagen={imagenes.vacios.busqueda} accion="Ver socios" iconoAccion="people" onAccion={() => router.replace('/socios')} />
      </Pantalla>
    );
  }
  const { socio } = datos;

  async function descongelarYa(m: Membresia) {
    const r = await descongelar(db, m);
    await cargar();
    toast({ texto: `Descongelada: ahora vence el ${fechaCorta(r.hasta)} (+${r.dias} días)`, icono: 'sunny' });
  }

  async function anular(m: Membresia) {
    const ok = await confirmar({ titulo: '¿Anular esta membresía?', mensaje: 'Se anula también su pago. Úsalo solo si se cargó por error. Esta acción no se puede deshacer.', icono: 'close-circle-outline', textoAceptar: 'Anular', peligro: true });
    if (!ok) return;
    await anularMembresia(db, m.id);
    await cargar();
    toast({ texto: 'Membresía anulada', icono: 'close-circle' });
  }

  function opcionesMembresia(m: Membresia) {
    const e = estadoMembresia(m, hoyISO());
    opciones(m.plan, [
      ...(puede('cobrar') && (e === 'activa' || e === 'por_vencer' || e === 'sin_clases') ? [{ icono: 'snow' as const, texto: 'Congelar', detalle: 'Pausa la membresía sin perder días', onPress: () => router.push(`/congelar/${m.id}?socio=${socio.id}`) }] : []),
      ...(puede('cobrar') && e === 'congelada' ? [{ icono: 'sunny' as const, texto: 'Descongelar', detalle: 'El vencimiento se corre los días congelados', onPress: () => void descongelarYa(m) }] : []),
      ...(puede('anular_pago') && e !== 'anulada' ? [{ icono: 'close-circle' as const, texto: 'Anular membresía', peligro: true, onPress: () => void anular(m) }] : []),
    ], `${fechaCorta(m.desde)} al ${fechaCorta(m.hasta)}`);
  }

  function opcionesPago(p: Pago) {
    opciones(p.concepto, [
      { icono: 'document-text', texto: 'Ver recibo en PDF', onPress: () => void recibo(p) },
      ...(puede('anular_pago') && !p.anulado
        ? [{
            icono: 'close-circle' as const,
            texto: 'Anular pago',
            peligro: true,
            onPress: async () => {
              await anularPago(db, p.id);
              await cargar();
              toast({ texto: 'Pago anulado', icono: 'close-circle', accion: { texto: 'Deshacer', onPress: async () => { await restaurarPago(db, p.id); await cargar(); } } });
            },
          }]
        : []),
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo={socio.nombre}
      subtitulo={`Socio ${socio.codigo_qr}`}
      onAtras={volver}
      acciones={<BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={() => menu(socio)} />}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <CabeceraFicha socio={socio} asistenciasMes={datos.mes} />
      </Aparece>
      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <View className={esTablet ? 'flex-1 gap-l' : 'gap-l'}>
          <Aparece indice={1}>
            <SeccionMembresias lista={datos.membresias} onElegir={opcionesMembresia} />
          </Aparece>
          <Aparece indice={2}>
            <SeccionPagos lista={datos.pagos} onElegir={opcionesPago} onVerTodos={() => router.push(`/pagos?socio=${socio.id}`)} />
          </Aparece>
        </View>
        <View className={esTablet ? 'flex-1 gap-l' : 'gap-l'}>
          <Aparece indice={3}>
            <SeccionContactos lista={datos.contactos} onNuevo={puede('recuperar') ? () => router.push(`/mensaje-recuperacion?socio=${socio.id}`) : undefined} />
          </Aparece>
          <Aparece indice={4}>
            <DatosPersonales socio={socio} />
          </Aparece>
        </View>
      </View>
    </Pantalla>
  );
}
