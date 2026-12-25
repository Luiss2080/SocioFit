import { useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../src/components/ui';
import { guardarPlan, obtenerPlan } from '../src/db/membresias';
import { bs } from '../src/lib/informes';
import { precioPorDia, TIPOS_PLAN, validarPlan, type TipoPlan } from '../src/lib/membresias';
import { useDiseno } from '../src/ui/diseno';
import { imagenPlan } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

type Errores = ReturnType<typeof validarPlan> & { general?: string };

/** Alta y edición de un plan: tipo, nombre, precio, duración y cantidad de clases. */
export default function FormPlan() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [listo, setListo] = useState(!id);
  const [tipo, setTipo] = useState<TipoPlan>('mensual');
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [dias, setDias] = useState('30');
  const [clases, setClases] = useState('12');
  const [descripcion, setDescripcion] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!id) return;
    void obtenerPlan(db, Number(id)).then((p) => {
      if (p) {
        setTipo(p.tipo);
        setNombre(p.nombre);
        setPrecio(String(p.precio));
        setDias(String(p.dias));
        setClases(String(p.clases ?? 12));
        setDescripcion(p.descripcion ?? '');
      }
      setListo(true);
    });
  }, [db, id]);

  function elegirTipo(t: TipoPlan) {
    setTipo(t);
    if (!id) setDias(String(TIPOS_PLAN.find((x) => x.valor === t)?.dias ?? 30));
  }

  async function guardar() {
    const e = validarPlan({ nombre, precio, dias, tipo, clases });
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await guardarPlan(db, { nombre, tipo, precio: Number(precio.replace(',', '.')), dias: Number(dias), clases: tipo === 'clases' ? Number(clases) : null, descripcion }, id ? Number(id) : undefined);
      toast({ texto: 'Guardado correctamente.', icono: 'pricetags' });
      volver('/planes');
    } catch (err) {
      console.error(err);
      setErrores({ general: 'No se pudo guardar. Intenta de nuevo.' });
    } finally {
      setGuardando(false);
    }
  }

  const n = Number(precio.replace(',', '.'));
  const d = Number(dias);
  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={id ? 'Editar plan' : 'Nuevo plan'} subtitulo="Lo que se cobra en la recepción" onAtras={() => volver('/planes')} />} pie={listo ? <BotonDegradado texto="Guardar plan" icono="checkmark-circle-outline" onPress={() => void guardar()} cargando={guardando} /> : undefined}>
        {!listo ? (
          <Cargando filas={2} />
        ) : (
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-l">
              <View className="items-center">
                <Image source={imagenPlan(tipo)} style={{ width: 110, height: 110 }} resizeMode="contain" accessibilityIgnoresInvertColors />
              </View>
              <Chips<TipoPlan> etiqueta="Tipo de plan" valor={tipo} onCambiar={elegirTipo} opciones={TIPOS_PLAN.map((t) => ({ valor: t.valor, texto: t.texto }))} />
              <Campo etiqueta="Nombre del plan" icono="pricetag" placeholder="Ej.: Mensual libre" value={nombre} onChangeText={setNombre} error={errores.nombre} maxLength={40} />
              <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
                <View className={esTablet ? 'flex-1' : ''}>
                  <Campo etiqueta="Precio" icono="cash" sufijo="Bs" placeholder="250" value={precio} onChangeText={setPrecio} error={errores.precio} keyboardType="decimal-pad" />
                </View>
                <View className={esTablet ? 'flex-1' : ''}>
                  <Campo etiqueta="Duración" icono="calendar" sufijo="días" value={dias} onChangeText={(t) => setDias(t.replace(/\D/g, ''))} error={errores.dias} keyboardType="number-pad" maxLength={3} />
                </View>
              </View>
              {tipo === 'clases' ? <Campo etiqueta="Cantidad de clases" icono="barbell" sufijo="clases" value={clases} onChangeText={(t) => setClases(t.replace(/\D/g, ''))} error={errores.clases} keyboardType="number-pad" maxLength={3} ayuda="Cada asistencia descuenta una clase" /> : null}
              <Campo etiqueta="Descripción (opcional)" icono="document-text" placeholder="Qué incluye" value={descripcion} onChangeText={setDescripcion} multiline maxLength={160} />
              {Number.isFinite(n) && n > 0 && d > 0 ? <Text className="text-center text-[13px] text-gris">Sale a {bs(precioPorDia(n, d))} por día{tipo === 'clases' && Number(clases) > 0 ? ` · ${bs(Math.round((n / Number(clases)) * 100) / 100)} por clase` : ''}</Text> : null}
              {errores.general ? <Text className="rounded-campo bg-peligro-suave p-m font-negrita text-[13.5px] text-peligro dark:text-peligro-claro">{errores.general}</Text> : null}
            </Hoja>
          </Aparece>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
