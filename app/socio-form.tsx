import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { SelectorFoto } from '../src/components/socios/SelectorFoto';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { actualizarSocio, crearSocio, existeNombre, obtenerSocio, validarSocio } from '../src/db/socios';
import { fechaCorta, leerFechaCorta } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

const OBJETIVOS = ['Bajar de peso', 'Ganar masa muscular', 'Mejorar la resistencia', 'Salud y bienestar', 'Preparación deportiva'];
type Errores = Partial<Record<'nombre' | 'telefono' | 'correo' | 'nacimiento' | 'general', string>>;

/** Alta y edición del socio con su foto. Al dar de alta se pasa a asignarle el plan y cobrar. */
export default function FormSocio() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [listo, setListo] = useState(!id);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [documento, setDocumento] = useState('');
  const [correo, setCorreo] = useState('');
  const [nacimiento, setNacimiento] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [nota, setNota] = useState('');
  const [foto, setFoto] = useState<string | null>(null);
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';

  useEffect(() => {
    if (!id) return;
    void obtenerSocio(db, Number(id)).then((s) => {
      if (s) {
        setNombre(s.nombre);
        setTelefono(s.telefono ?? '');
        setDocumento(s.documento ?? '');
        setCorreo(s.correo ?? '');
        setNacimiento(s.nacimiento ? fechaCorta(s.nacimiento) : '');
        setObjetivo(s.objetivo ?? '');
        setNota(s.nota ?? '');
        setFoto(s.foto);
      }
      setListo(true);
    });
  }, [db, id]);

  async function guardar() {
    const e: Errores = validarSocio({ nombre, telefono, correo });
    const fechaNac = nacimiento.trim() ? leerFechaCorta(nacimiento) : null;
    if (nacimiento.trim() && (!fechaNac || fechaNac > hoyISO())) e.nacimiento = 'Escribe la fecha como 15/03/1994';
    setErrores(e);
    if (Object.keys(e).length) return;
    if (await existeNombre(db, nombre, id ? Number(id) : undefined)) {
      const seguir = await confirmar({ titulo: 'Ya hay un socio con ese nombre', mensaje: '¿Es otra persona con el mismo nombre? Si es la misma, búscala en Socios para no duplicarla.', icono: 'people-outline', textoAceptar: 'Guardar igual' });
      if (!seguir) return;
    }
    setGuardando(true);
    try {
      const datos = { nombre, telefono: telefono.replace(/[\s-]/g, ''), documento, correo, nacimiento: fechaNac, objetivo, nota, foto };
      if (id) {
        await actualizarSocio(db, Number(id), datos);
        toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
        volver('/socios');
      } else {
        const nuevo = await crearSocio(db, datos);
        toast({ texto: `${nombre.trim()} ya tiene su carnet`, icono: 'id-card' });
        router.replace(`/renovar/${nuevo}?nuevo=1`);
      }
    } catch (err) {
      console.error(err);
      setErrores({ general: 'No se pudo guardar. Intenta de nuevo.' });
    } finally {
      setGuardando(false);
    }
  }

  const cambiar = (f: (t: string) => void, campo: keyof Errores) => (t: string) => {
    f(t);
    if (errores[campo]) setErrores((x) => ({ ...x, [campo]: undefined }));
  };

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={<EncabezadoApp titulo={id ? 'Editar socio' : 'Nuevo socio'} subtitulo={id ? 'Datos y foto del carnet' : 'Después eliges su plan'} onAtras={() => volver('/socios')} />}
        pie={listo ? <BotonDegradado texto={id ? 'Guardar cambios' : 'Guardar y elegir plan'} icono={id ? 'checkmark-circle-outline' : 'arrow-forward-circle-outline'} onPress={() => void guardar()} cargando={guardando} /> : undefined}
      >
        {!listo ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <SelectorFoto nombre={nombre} foto={foto} onCambiar={setFoto} />
                <Campo etiqueta="Nombre completo" icono="person" placeholder="Ej.: Ana Rojas" value={nombre} onChangeText={cambiar(setNombre, 'nombre')} error={errores.nombre} autoCapitalize="words" maxLength={60} />
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Teléfono (WhatsApp)" icono="call" placeholder="Ej.: 71234567" value={telefono} onChangeText={cambiar(setTelefono, 'telefono')} error={errores.telefono} keyboardType="phone-pad" ayuda="Para escribirle si deja de venir" />
                  </View>
                  <View className={celda}>
                    <Campo etiqueta="Documento (opcional)" icono="card" placeholder="Carnet de identidad" value={documento} onChangeText={setDocumento} maxLength={20} />
                  </View>
                </View>
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Correo (opcional)" icono="mail" placeholder="nombre@correo.com" value={correo} onChangeText={cambiar(setCorreo, 'correo')} error={errores.correo} keyboardType="email-address" autoCapitalize="none" />
                  </View>
                  <View className={celda}>
                    <Campo etiqueta="Nacimiento (opcional)" icono="calendar" placeholder="DD/MM/AAAA" value={nacimiento} onChangeText={cambiar(setNacimiento, 'nacimiento')} error={errores.nacimiento} keyboardType="numbers-and-punctuation" maxLength={10} />
                  </View>
                </View>
                {errores.general ? (
                  <Text accessibilityLiveRegion="polite" className="rounded-campo bg-peligro-suave p-m font-negrita text-[13.5px] text-peligro dark:text-peligro-claro">
                    {errores.general}
                  </Text>
                ) : null}
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Objetivo y notas" subtitulo="Ayudan a personalizar el mensaje si deja de venir" />
                <Chips<string> etiqueta="Objetivo" valor={objetivo} onCambiar={(v) => setObjetivo(v === objetivo ? '' : v)} opciones={OBJETIVOS.map((o) => ({ valor: o, texto: o }))} />
                <Campo etiqueta="Nota (opcional)" icono="document-text" placeholder="Lesiones, horarios, preferencias…" value={nota} onChangeText={setNota} multiline maxLength={300} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
