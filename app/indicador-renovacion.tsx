import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { FotoSocio } from '../src/components/socios/FotoSocio';
import { Text } from '../src/components/Texto';
import { Aparece, BarrasDobles, Cargando, Chips, Dona, EncabezadoApp, Hoja, Leyenda, Pantalla, Pulsa, Separador, TituloSeccion } from '../src/components/ui';
import { indicadorPorMes, sinRenovarDelMes } from '../src/db/informes';
import { fechaCorta, mesCorto, nombreMes } from '../src/lib/fechas';
import type { Indicador } from '../src/lib/recuperacion';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Mes = { mes: string } & Indicador;
type Pendiente = Awaited<ReturnType<typeof sinRenovarDelMes>>[number];

/** Indicador mensual (HU-05): vencidos, renovados y porcentaje. RP-05: sin vencimientos no se divide entre cero. */
export default function IndicadorRenovacion() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet } = useDiseno();
  const [meses, setMeses] = useState<Mes[] | null>(null);
  const [elegido, setElegido] = useState<string | null>(null);
  const [pendientes, setPendientes] = useState<Pendiente[]>([]);

  const cargar = useCallback(async () => {
    const l = await indicadorPorMes(db, 6);
    setMeses(l);
    const mes = elegido ?? l[l.length - 1].mes;
    setElegido(mes);
    setPendientes(await sinRenovarDelMes(db, mes));
  }, [db, elegido]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const actual = meses?.find((m) => m.mes === elegido) ?? null;
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Renovación" subtitulo="Cuántos renuevan cada mes" onAtras={volver} />}>
      {!meses || !actual ? (
        <Cargando filas={3} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={12}>
              <Chips<string> etiqueta="Mes" deslizable valor={actual.mes} onCambiar={setElegido} opciones={meses.map((m) => ({ valor: m.mes, texto: `${mesCorto(`${m.mes}-01`)} ${m.mes.slice(2, 4)}`, contador: m.vencieron }))} />
            </Hoja>
          </Aparece>
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={1} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.xl} curva className="items-center gap-l">
                <TituloSeccion titulo={`Indicador de ${nombreMes(`${actual.mes}-01`)}`} subtitulo="De las membresías que vencieron en el mes" />
                {actual.porcentaje == null ? (
                  <View className="items-center gap-s">
                    <Image source={imagenes.ilustraciones.renovacion} style={{ width: 150, height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                    <Text className="text-center font-extra text-[17px] text-tinta">Sin vencimientos en el mes</Text>
                    <Text className="text-center text-[13.5px] text-gris">Sin vencimientos no se divide entre cero: el porcentaje aparece cuando venza la primera membresía.</Text>
                  </View>
                ) : (
                  <Dona
                    centro={`${actual.porcentaje} %`}
                    subtitulo="renovaron"
                    porciones={[
                      { clave: 'r', texto: 'Renovaron', valor: actual.renovaron, color: pal.exito },
                      { clave: 's', texto: 'Sin renovar', valor: actual.sinRenovar, color: pal.peligro },
                    ]}
                  />
                )}
                <View className="w-full flex-row gap-s">
                  <Cifra valor={actual.vencieron} texto="vencieron" />
                  <Cifra valor={actual.renovaron} texto="renovaron" color={pal.exito} />
                  <Cifra valor={actual.sinRenovar} texto="sin renovar" color={actual.sinRenovar ? pal.peligro : undefined} />
                </View>
              </Hoja>
            </Aparece>
            <Aparece indice={2} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Últimos 6 meses" subtitulo="Vencieron y renovaron cada mes" />
                <BarrasDobles datos={meses.map((m) => ({ etiqueta: mesCorto(`${m.mes}-01`), a: m.vencieron, b: m.renovaron, resaltada: m.mes === actual.mes }))} colorA={pal.oscuro ? '#64748B' : '#CBD5E1'} colorB={pal.exito} describir={(d) => `${d.etiqueta}: ${d.a} vencieron, ${d.b} renovaron`} />
                <View className="flex-row justify-center gap-l">
                  <Leyenda color={pal.oscuro ? '#64748B' : '#CBD5E1'} texto="Vencieron" />
                  <Leyenda color={pal.exito} texto="Renovaron" />
                </View>
              </Hoja>
            </Aparece>
          </View>
          <Aparece indice={3}>
            <Hoja relleno={espacios.l}>
              <TituloSeccion titulo="No renovaron" subtitulo="Escríbeles para traerlos de vuelta" />
              {pendientes.length === 0 ? <Text className="py-m text-[13.5px] text-gris">Todos los que vencieron este mes ya renovaron.</Text> : null}
              {pendientes.map((p, i) => (
                <View key={p.id}>
                  {i > 0 ? <Separador /> : null}
                  <View className="min-h-[58px] flex-row items-center gap-m py-s">
                    <Pulsa onPress={() => router.push(`/socio/${p.id}`)} accessibilityLabel={`${p.nombre}, venció el ${fechaCorta(p.hasta)}`} className="flex-1 flex-row items-center gap-m">
                      <FotoSocio nombre={p.nombre} foto={p.foto} tamano={42} />
                      <View className="flex-1">
                        <Text className="font-extra text-[15px] text-tinta">{p.nombre}</Text>
                        <Text className="text-[12.5px] text-gris">
                          {p.plan} · venció el {fechaCorta(p.hasta)}
                        </Text>
                      </View>
                    </Pulsa>
                    <Pulsa onPress={() => router.push(`/mensaje-recuperacion?socio=${p.id}`)} accessibilityLabel={`Escribir a ${p.nombre}`} className="min-h-[40px] justify-center rounded-pildora bg-marca-suave px-m">
                      <Text className="font-extra text-[13px] text-acento">Escribir</Text>
                    </Pulsa>
                  </View>
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

function Cifra({ valor, texto, color }: { valor: number; texto: string; color?: string }) {
  return (
    <View className="flex-1 items-center rounded-boton bg-fondo py-m">
      <Text className="font-extra text-[22px] text-tinta" style={color ? { color } : undefined}>
        {valor}
      </Text>
      <Text className="text-[12px] text-gris">{texto}</Text>
    </View>
  );
}
