import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Escribir } from '../src/components/socios/Escribir';
import { FotoSocio } from '../src/components/socios/FotoSocio';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Cargando, Chips, ContadorMonto, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { borrarContacto, cambiarResultadoContacto, listarContactos, type Contacto } from '../src/db/asistencias';
import { obtenerSocio, type SocioResumen } from '../src/db/socios';
import { fechaCorta } from '../src/lib/fechas';
import { porcentaje } from '../src/lib/format';
import { nombreResultado, RESULTADOS_CONTACTO } from '../src/lib/recuperacion';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todos' | 'pendientes' | 'volvieron';

/** Contacto y resultado (HU-04): escribir por WhatsApp a un inactivo, anotar el contacto y seguir si volvió. */
export default function Recuperacion() {
  const db = useSQLiteContext();
  const { socio: socioId } = useLocalSearchParams<{ socio?: string }>();
  const { opciones, toast } = useDialogos();
  const [socio, setSocio] = useState<SocioResumen | null>(null);
  const [lista, setLista] = useState<Contacto[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todos');

  const cargar = useCallback(async () => {
    const [s, l] = await Promise.all([socioId ? obtenerSocio(db, Number(socioId)) : Promise.resolve(null), listarContactos(db, socioId ? Number(socioId) : undefined)]);
    setSocio(s);
    setLista(l);
  }, [db, socioId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const resumen = useMemo(() => {
    const l = lista ?? [];
    const volvieron = l.filter((c) => c.volvio_en || c.resultado === 'volvio').length;
    return { total: l.length, volvieron, tasa: porcentaje(volvieron, l.length) };
  }, [lista]);
  const visibles = (lista ?? []).filter((c) => (filtro === 'todos' ? true : filtro === 'volvieron' ? c.volvio_en || c.resultado === 'volvio' : !c.volvio_en && c.resultado !== 'volvio' && c.resultado !== 'no_interesado'));

  function resultado(c: Contacto) {
    opciones(`Resultado con ${c.socio}`, [
      ...RESULTADOS_CONTACTO.map((r) => ({
        icono: r.valor === 'volvio' ? ('barbell' as const) : r.valor === 'no_interesado' ? ('close-circle' as const) : ('chatbubble' as const),
        texto: r.texto,
        elegida: r.valor === c.resultado,
        onPress: async () => {
          await cambiarResultadoContacto(db, c.id, r.valor);
          await cargar();
          toast({ texto: `Resultado: ${r.texto}`, icono: 'checkmark-circle' });
        },
      })),
      { icono: 'trash', texto: 'Borrar este contacto', peligro: true, onPress: async () => { await borrarContacto(db, c.id); await cargar(); toast({ texto: 'Contacto borrado', icono: 'trash' }); } },
    ], fechaCorta(c.fecha));
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/alerta-inactividad'));
  return (
    <Pantalla encabezado={<EncabezadoApp titulo={socio ? 'Escribir al socio' : 'Recuperación'} subtitulo="Contacto y resultado" onAtras={volver} />}>
      {!lista ? (
        <Cargando filas={4} />
      ) : (
        <>
          {socio ? (
            <Aparece>
              <Escribir socio={socio} ultimoContacto={lista[0]?.fecha ?? null} onEnviado={() => void cargar()} />
            </Aparece>
          ) : (
            <Aparece>
              <Hoja relleno={espacios.l} curva className="gap-m">
                <TituloSeccion titulo="¿Funcionan los mensajes?" subtitulo="Socios que volvieron después de que les escribieras" />
                <View className="flex-row gap-s">
                  <Cifra valor={resumen.total} texto="contactos" />
                  <Cifra valor={resumen.volvieron} texto="volvieron" />
                  <Cifra valor={resumen.tasa} texto="% de regreso" />
                </View>
              </Hoja>
            </Aparece>
          )}
          <Aparece indice={1}>
            <Hoja relleno={espacios.l}>
              <TituloSeccion titulo={socio ? 'Contactos anteriores' : 'Contactos'} subtitulo="Toca uno para anotar qué pasó" />
              {!socio ? <Chips<Filtro> etiqueta="Filtrar contactos" valor={filtro} onCambiar={setFiltro} opciones={[{ valor: 'todos', texto: 'Todos' }, { valor: 'pendientes', texto: 'Sin volver' }, { valor: 'volvieron', texto: 'Volvieron', icono: 'barbell-outline' }]} /> : null}
              {visibles.length === 0 ? (
                <Aviso titulo="Sin contactos" mensaje={socio ? 'Todavía no le escribiste a este socio.' : 'Escribe a los inactivos desde su lista y aquí verás el resultado.'} imagen={imagenes.bienvenida.recuperar} accion={socio ? undefined : 'Ver inactivos'} iconoAccion="walk" onAccion={() => router.push('/alerta-inactividad')} />
              ) : (
                visibles.map((c, i) => (
                  <View key={c.id}>
                    {i > 0 ? <Separador /> : null}
                    <Pulsa onPress={() => resultado(c)} accessibilityLabel={`${c.socio}, ${nombreResultado(c.resultado)}`} className="min-h-[60px] flex-row items-center gap-m py-s">
                      <FotoSocio nombre={c.socio} foto={c.foto} tamano={42} />
                      <View className="flex-1">
                        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
                          {c.socio}
                        </Text>
                        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                          {fechaCorta(c.fecha)} · {c.canal === 'whatsapp' ? 'WhatsApp' : 'En persona'} · {nombreResultado(c.resultado)}
                        </Text>
                      </View>
                      {c.volvio_en ? <Insignia texto={`Volvió ${fechaCorta(c.volvio_en)}`} tono="exito" icono="barbell" /> : <Insignia texto="Sin volver" tono="neutro" />}
                    </Pulsa>
                  </View>
                ))
              )}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

function Cifra({ valor, texto }: { valor: number; texto: string }) {
  return (
    <View className="flex-1 items-center rounded-boton bg-fondo py-m">
      <ContadorMonto valor={valor} formato={(n) => String(Math.round(n))} className="font-extra text-[22px] text-acento" />
      <Text className="text-[12px] text-gris">{texto}</Text>
    </View>
  );
}
