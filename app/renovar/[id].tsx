import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FotoSocio } from '../../src/components/socios/FotoSocio';
import { TarjetaPlan } from '../../src/components/socios/TarjetaPlan';
import { useRecibo } from '../../src/components/socios/useRecibo';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { listarPagos, listarPlanes, METODOS_PAGO, renovar, type MetodoPago, type Plan } from '../../src/db/membresias';
import { obtenerSocio, type SocioResumen } from '../../src/db/socios';
import { fechaCorta } from '../../src/lib/fechas';
import { hoyISO } from '../../src/lib/format';
import { bs } from '../../src/lib/informes';
import { calcularRenovacion } from '../../src/lib/membresias';
import { useDiseno } from '../../src/ui/diseno';
import { imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { espacios } from '../../src/ui/tokens';

/** Asignar o renovar el plan del socio y cobrarlo. RP-01: renovar antes extiende desde el vencimiento actual. */
export default function Renovar() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { id, nuevo } = useLocalSearchParams<{ id: string; nuevo?: string }>();
  const { usuario } = useSesion();
  const { confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const recibo = useRecibo();
  const [socio, setSocio] = useState<SocioResumen | null | undefined>(undefined);
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState<MetodoPago>('efectivo');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void (async () => {
      const [s, p] = await Promise.all([obtenerSocio(db, Number(id)), listarPlanes(db, true)]);
      setSocio(s);
      setPlanes(p);
      const actual = p.find((x) => x.nombre === s?.plan) ?? p[0] ?? null;
      setPlan(actual);
      setMonto(actual ? String(actual.precio) : '');
    })();
  }, [db, id]);

  const hoy = hoyISO();
  // La membresía que se extiende es la que vence más tarde (puede haber una futura ya pagada).
  const vigenteHasta = socio?.hasta && socio.m_estado !== 'anulada' ? socio.hasta : null;
  const vista = useMemo(() => (plan ? calcularRenovacion(vigenteHasta, hoy, plan.dias) : null), [plan, vigenteHasta, hoy]);

  function elegir(p: Plan) {
    setPlan(p);
    setMonto(String(p.precio));
    setError(null);
  }

  async function cobrar() {
    if (!socio || !plan || !vista) return;
    const valor = Number(monto.replace(',', '.'));
    if (!monto.trim()) return setError('Completa este campo');
    if (!Number.isFinite(valor) || valor < 0) return setError('Escribe un monto mayor o igual a 0');
    setError(null);
    const ok = await confirmar({ titulo: `¿Cobrar ${bs(valor)}?`, mensaje: `${plan.nombre} para ${socio.nombre}, del ${fechaCorta(vista.desde)} al ${fechaCorta(vista.hasta)}.`, icono: 'cash-outline', textoAceptar: 'Cobrar' });
    if (!ok) return;
    setGuardando(true);
    try {
      await renovar(db, { socioId: socio.id, planId: plan.id, monto: valor, metodo, registradoPor: usuario?.usuario ?? 'recepcion' });
      const [pago] = await listarPagos(db, { socioId: socio.id, limite: 1 });
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle', accion: pago ? { texto: 'Recibo', onPress: () => void recibo(pago) } : undefined });
      router.replace(`/socio/${socio.id}`);
    } catch (e) {
      console.error(e);
      setError('No se pudo guardar. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  const titulo = nuevo ? 'Elige su plan' : socio?.m_id ? 'Renovar membresía' : 'Asignar plan';
  const volver = () => (router.canGoBack() ? router.back() : router.replace(`/socio/${id}`));
  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={<EncabezadoApp titulo={titulo} subtitulo={socio ? socio.nombre : 'Cobro de la membresía'} onAtras={volver} />}
        pie={socio && plan ? <BotonDegradado texto={`Cobrar ${bs(Number(monto.replace(',', '.')) || 0)}`} icono="cash-outline" onPress={() => void cobrar()} cargando={guardando} /> : undefined}
      >
        {socio === undefined ? (
          <Cargando filas={3} />
        ) : !socio ? (
          <Aviso titulo="Este socio ya no existe" imagen={imagenes.vacios.busqueda} accion="Volver" iconoAccion="arrow-back" onAccion={volver} />
        ) : planes.length === 0 ? (
          <Aviso titulo="No hay planes activos" mensaje="Crea al menos un plan con su precio y duración para poder cobrar." imagen={imagenes.ilustraciones.pago} accion="Ver planes" iconoAccion="pricetags" onAccion={() => router.push('/planes')} />
        ) : (
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.l} className="gap-s">
                <TituloSeccion titulo="Plan" subtitulo="Toca el que va a pagar" />
                {planes.map((p) => (
                  <TarjetaPlan key={p.id} plan={p} elegido={p.id === plan?.id} onPress={() => elegir(p)} />
                ))}
              </Hoja>
            </Aparece>
            <Aparece indice={1} className={esTablet ? 'flex-1' : ''}>
              <Hoja relleno={espacios.xl} curva className="gap-l">
                <View className="flex-row items-center gap-m">
                  <FotoSocio nombre={socio.nombre} foto={socio.foto} tamano={52} />
                  <View className="flex-1">
                    <Text className="font-extra text-[16px] text-tinta">{socio.nombre}</Text>
                    <Text className="text-[13px] text-gris">{socio.hasta ? `Su plan actual vence el ${fechaCorta(socio.hasta)}` : 'Todavía no tiene plan'}</Text>
                  </View>
                </View>
                {vista ? (
                  <View>
                    <FilaDato etiqueta="Empieza" valor={fechaCorta(vista.desde)} />
                    <FilaDato etiqueta="Vence" valor={fechaCorta(vista.hasta)} destacado />
                  </View>
                ) : null}
                {vista?.extendida ? (
                  <View className="flex-row gap-s rounded-campo bg-marca-suave p-m">
                    <Ionicons name="information-circle" size={20} color={pal.acento} />
                    <Text className="flex-1 text-[13.5px] leading-[19px] text-acento">Renovar antes extiende desde el vencimiento actual: no pierde los días que ya pagó.</Text>
                  </View>
                ) : null}
                <Campo etiqueta="Monto a cobrar" icono="cash" sufijo="Bs" value={monto} onChangeText={(t) => {
                    setMonto(t);
                    setError(null);
                  }} error={error} keyboardType="decimal-pad" ayuda={plan && Number(monto) !== plan.precio ? `Precio del plan: ${bs(plan.precio)}` : 'Puedes aplicar un descuento'} />
                <Chips<MetodoPago> etiqueta="Forma de pago" valor={metodo} onCambiar={setMetodo} opciones={METODOS_PAGO.map((m) => ({ valor: m.valor, texto: m.texto, icono: `${m.icono}-outline` as const }))} />
              </Hoja>
            </Aparece>
          </View>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
