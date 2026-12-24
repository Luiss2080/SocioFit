import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BarraRanking, BarrasDobles, BotonDegradado, Cargando, Chips, ContadorMonto, Dona, EncabezadoApp, Hoja, Leyenda, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { listarAsistencias } from '../src/db/asistencias';
import { estadisticas, type Estadisticas } from '../src/db/informes';
import { listarPagos, nombreMetodo } from '../src/db/membresias';
import { nombreOrganizacion } from '../src/db/organizacion';
import { listarSocios } from '../src/db/socios';
import { compartirPdf, compartirTexto } from '../src/lib/archivos';
import { htmlInforme } from '../src/lib/documentos';
import { mesCorto, sumarDias } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { bs, completarDias, completarHoras, csv, horaPico } from '../src/lib/informes';
import { useDiseno } from '../src/ui/diseno';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Periodo = 7 | 30 | 90;
const COLORES = ['#EF4444', '#F59E0B', '#0EA5E9', '#8B5CF6', '#10B981', '#64748B'];

/** Informes y estadísticas: asistencia por hora y día, socios por plan, cobros por mes y forma de pago; PDF y CSV. */
export default function Informes() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { avisar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [periodo, setPeriodo] = useState<Periodo>(30);
  const [e, setE] = useState<Estadisticas | null>(null);

  const cargar = useCallback(async () => setE(await estadisticas(db, periodo)), [db, periodo]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const horas = e ? completarHoras(e.porHora) : [];
  const dias = e ? completarDias(e.porDia) : [];
  const pico = horaPico(horas);
  const cobrado = e?.porMetodo.reduce((s, m) => s + m.total, 0) ?? 0;

  async function pdf() {
    if (!e) return;
    try {
      const gimnasio = await nombreOrganizacion(db);
      await compartirPdf(
        htmlInforme({ gimnasio, periodo: `últimos ${periodo} días`, kpis: [{ titulo: 'asistencias', valor: String(e.asistencias) }, { titulo: 'por día', valor: String(e.promedioDiario) }, { titulo: 'socios que vinieron', valor: String(e.sociosQueVinieron) }, { titulo: 'cobrado', valor: bs(cobrado) }], porHora: horas, porDia: dias, porPlan: e.porPlan, ingresos: e.ingresosMes }, hoyISO()),
        'Informe del gimnasio',
      );
    } catch (err) {
      console.error(err);
      void avisar({ titulo: 'No se pudo generar el PDF', tipo: 'error' });
    }
  }

  async function exportar(tipo: 'socios' | 'asistencias' | 'pagos') {
    try {
      const hoy = hoyISO();
      let texto = '';
      if (tipo === 'socios') texto = csv(['codigo', 'nombre', 'telefono', 'plan', 'desde', 'hasta', 'estado', 'ultima_visita'], (await listarSocios(db)).map((s) => [s.codigo_qr, s.nombre, s.telefono, s.plan, s.desde, s.hasta, s.estado, s.ultima?.slice(0, 10) ?? '']));
      if (tipo === 'asistencias') texto = csv(['fecha', 'codigo', 'socio', 'origen'], (await listarAsistencias(db, { desde: sumarDias(hoy, -(periodo - 1)), limite: 100000 })).map((a) => [a.fecha, a.codigo_qr, a.socio, a.origen]));
      if (tipo === 'pagos') texto = csv(['fecha', 'socio', 'concepto', 'metodo', 'monto', 'anulado'], (await listarPagos(db, { desde: sumarDias(hoy, -(periodo - 1)), limite: 100000 })).map((p) => [p.fecha.slice(0, 10), p.socio, p.concepto, nombreMetodo(p.metodo), p.monto, p.anulado ? 'si' : 'no']));
      await compartirTexto(`sociofit-${tipo}-${hoy}.csv`, texto, 'text/csv');
      toast({ texto: `CSV de ${tipo} listo`, icono: 'document-text' });
    } catch (err) {
      console.error(err);
      void avisar({ titulo: 'No se pudo exportar', tipo: 'error' });
    }
  }

  const totalPlanes = e?.porPlan.reduce((s, p) => s + p.n, 0) ?? 0;
  const col = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Informes" subtitulo="Asistencia y cobros" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
      <Aparece>
        <Hoja relleno={12}>
          <Chips<Periodo> etiqueta="Período" valor={periodo} onCambiar={setPeriodo} opciones={[{ valor: 7, texto: '7 días' }, { valor: 30, texto: '30 días' }, { valor: 90, texto: '90 días' }]} />
        </Hoja>
      </Aparece>
      {!e ? (
        <Cargando filas={4} />
      ) : (
        <>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} curva className="gap-m">
              <View className="flex-row flex-wrap gap-s">
                <Kpi valor={e.asistencias} texto="asistencias" />
                <Kpi valor={e.promedioDiario} texto="por día" decimal />
                <Kpi valor={e.sociosQueVinieron} texto="socios vinieron" />
              </View>
              <Text className="text-[13px] text-gris">Cobrado en el período</Text>
              <ContadorMonto valor={cobrado} formato={bs} className="font-extra text-[28px] text-acento" />
            </Hoja>
          </Aparece>
          <View className={col}>
            <Aparece indice={2} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Asistencia por hora" subtitulo={pico != null ? `Hora pico: ${String(pico).padStart(2, '0')}:00` : 'Sin asistencias'} />
                <BarrasDobles datos={horas.map((h) => ({ etiqueta: String(h.hora), a: 0, b: h.n, resaltada: h.hora === pico }))} colorB={pal.acento} describir={(d) => `${d.etiqueta} horas: ${d.b}`} />
              </Hoja>
            </Aparece>
            <Aparece indice={3} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Asistencia por día" subtitulo="Lunes a domingo" />
                {dias.map((d, i) => (
                  <View key={d.dia} className="flex-row items-center gap-m">
                    <Text className="w-[36px] font-negrita text-[13px] text-gris">{d.dia}</Text>
                    <View className="flex-1"><BarraRanking fraccion={d.n / Math.max(1, ...dias.map((x) => x.n))} color={pal.acento} retraso={i * 60} /></View>
                    <Text className="w-[34px] text-right font-extra text-[13px] text-tinta">{d.n}</Text>
                  </View>
                ))}
              </Hoja>
            </Aparece>
          </View>
          <View className={col}>
            <Aparece indice={4} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.l} className="items-center gap-m">
                <TituloSeccion titulo="Socios activos por plan" />
                <Dona centro={String(totalPlanes)} subtitulo="activos" porciones={e.porPlan.map((p, i) => ({ clave: p.plan, texto: p.plan, valor: p.n, color: COLORES[i % COLORES.length] }))} />
                <View className="flex-row flex-wrap justify-center gap-m">
                  {e.porPlan.map((p, i) => <Leyenda key={p.plan} color={COLORES[i % COLORES.length]} texto={`${p.plan} (${p.n})`} />)}
                </View>
              </Hoja>
            </Aparece>
            <Aparece indice={5} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Cobrado por mes" subtitulo="Últimos 6 meses" />
                <BarrasDobles datos={e.ingresosMes.map((m) => ({ etiqueta: mesCorto(`${m.mes}-01`), a: 0, b: m.total }))} colorB={pal.exito} describir={(d) => `${d.etiqueta}: ${bs(d.b)}`} />
                {e.porMetodo.map((m) => (
                  <View key={m.metodo} className="flex-row justify-between">
                    <Text className="text-[13.5px] text-gris">{nombreMetodo(m.metodo)}</Text>
                    <Text className="font-extra text-[13.5px] text-tinta">{bs(m.total)}</Text>
                  </View>
                ))}
              </Hoja>
            </Aparece>
          </View>
          <Aparece indice={6}>
            <Hoja relleno={espacios.l} className="gap-m">
              <TituloSeccion titulo="Descargar" subtitulo="PDF con los gráficos o planillas CSV" />
              <BotonDegradado texto="Informe en PDF" icono="document-text-outline" onPress={() => void pdf()} />
              <View className={esTablet ? 'flex-row gap-m' : 'gap-m'}>
                <BotonDegradado className={esTablet ? 'flex-1' : ''} texto="CSV de socios" icono="people-outline" variante="contorno" onPress={() => void exportar('socios')} />
                <BotonDegradado className={esTablet ? 'flex-1' : ''} texto="CSV de asistencias" icono="time-outline" variante="contorno" onPress={() => void exportar('asistencias')} />
                <BotonDegradado className={esTablet ? 'flex-1' : ''} texto="CSV de pagos" icono="receipt-outline" variante="contorno" onPress={() => void exportar('pagos')} />
              </View>
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

function Kpi({ valor, texto, decimal }: { valor: number; texto: string; decimal?: boolean }) {
  return (
    <View className="min-w-[90px] flex-1 items-center rounded-boton bg-fondo py-m">
      <ContadorMonto valor={valor} formato={(n) => (decimal ? n.toFixed(1).replace('.', ',') : String(Math.round(n)))} className="font-extra text-[22px] text-tinta" />
      <Text className="text-[12px] text-gris">{texto}</Text>
    </View>
  );
}
