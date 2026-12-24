import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import {
  Aparece,
  Aviso,
  BotonDegradado,
  BotonRedondo,
  Campo,
  Cargando,
  Chips,
  EncabezadoApp,
  Hoja,
  HojaApp,
  Insignia,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../src/components/ui';
import { cambiarActivoUsuario, cambiarClaveUsuario, cambiarSocioUsuario, crearUsuario, listarUsuarios, MENSAJE_USUARIO_EXISTE, type Usuario } from '../src/db/cuentas';
import { socioPorCodigo } from '../src/db/socios';
import { NOMBRE_ROL, validarClave, validarUsuario } from '../src/lib/roles';
import { validarNombre } from '../src/lib/validacion';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Formulario = { nombre: string; usuario: string; clave: string; rol: 'recepcion' | 'socio'; socio: string };

/** El dueño crea cuentas de recepción y de socios (enlazadas a su carnet por código), las desactiva y les cambia la contraseña. */
export default function Usuarios() {
  const { cuentas, usuario: yo } = useSesion();
  const db = useSQLiteContext();
  const { confirmar, avisar } = useDialogos();
  const [lista, setLista] = useState<Usuario[] | null>(null);
  const [form, setForm] = useState<Formulario | null>(null);
  const [errores, setErrores] = useState<Partial<Formulario>>({});
  const [elegido, setElegido] = useState<Usuario | null>(null);
  const [claveNueva, setClaveNueva] = useState('');
  const [socioNuevo, setSocioNuevo] = useState('');
  const [errorClave, setErrorClave] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    if (yo) setLista(await listarUsuarios(cuentas, yo.organizacion));
  }, [cuentas, yo]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function crear() {
    if (!form || !yo) return;
    const e: Partial<Formulario> = {};
    const eN = validarNombre(form.nombre, { minimo: 3 });
    const eU = validarUsuario(form.usuario.trim().toLowerCase());
    const eC = validarClave(form.clave);
    if (eN) e.nombre = eN;
    if (eU) e.usuario = eU;
    if (eC) e.clave = eC;
    const codigo = form.socio.trim().toUpperCase();
    if (form.rol === 'socio' && !(await socioPorCodigo(db, codigo))) e.socio = 'No hay un socio con ese código (ej.: S0003)';
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await crearUsuario(cuentas, { nombre: form.nombre.trim(), usuario: form.usuario.trim().toLowerCase(), clave: form.clave, rol: form.rol, organizacion: yo.organizacion, socio: form.rol === 'socio' ? codigo : null });
      setForm(null);
      await cargar();
      void avisar({ titulo: form.rol === 'socio' ? 'Cuenta de socio creada' : 'Cuenta de recepción creada', mensaje: `Ya puede entrar con el usuario «${form.usuario.trim().toLowerCase()}» en este teléfono.`, tipo: 'exito' });
    } catch (err) {
      if (err instanceof Error && err.message === MENSAJE_USUARIO_EXISTE) setErrores({ usuario: MENSAJE_USUARIO_EXISTE });
      else void avisar({ titulo: 'No se pudo crear', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function alternar(u: Usuario) {
    const desactivar = !!u.activo;
    setElegido(null); // la hoja se cierra para que el diálogo quede adelante
    const ok = await confirmar({
      titulo: desactivar ? `¿Desactivar a ${u.nombre}?` : `¿Activar a ${u.nombre}?`,
      mensaje: desactivar ? 'No podrá entrar a la app. Lo que registró se conserva.' : 'Podrá volver a entrar con su contraseña.',
      icono: desactivar ? 'person-remove-outline' : 'person-add-outline',
      textoAceptar: desactivar ? 'Desactivar' : 'Activar',
      peligro: desactivar,
    });
    if (!ok) {
      setElegido(u);
      return;
    }
    await cambiarActivoUsuario(cuentas, u.id, !desactivar);
    await cargar();
  }

  async function nuevaClave() {
    if (!elegido) return;
    const e = validarClave(claveNueva);
    setErrorClave(e);
    if (e) return;
    await cambiarClaveUsuario(cuentas, elegido.id, claveNueva);
    setElegido(null);
    setClaveNueva('');
    void avisar({ titulo: 'Contraseña cambiada', mensaje: 'Pásale la contraseña nueva en persona.', tipo: 'exito' });
  }

  async function guardarEnlace() {
    if (!elegido) return;
    const codigo = socioNuevo.trim().toUpperCase();
    const socio = await socioPorCodigo(db, codigo);
    if (!socio) {
      setErrorClave('No hay un socio con ese código');
      return;
    }
    await cambiarSocioUsuario(cuentas, elegido.id, codigo);
    setElegido(null);
    await cargar();
    void avisar({ titulo: 'Carnet enlazado', mensaje: `${elegido.nombre} ve el carnet de ${socio.nombre}.`, tipo: 'exito' });
  }

  const abrirNuevo = () => {
    setErrores({});
    setForm({ nombre: '', usuario: '', clave: '', rol: 'recepcion', socio: '' });
  };
  const encabezado = (
    <EncabezadoApp
      titulo="Equipo y cuentas"
      subtitulo="Recepción y socios"
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))}
      acciones={<BotonRedondo icono="person-add" etiqueta="Nueva cuenta" onPress={abrirNuevo} />}
    />
  );
  const otros = (lista ?? []).filter((u) => u.id !== yo?.id);

  return (
    <Pantalla encabezado={encabezado}>
      {!lista ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.m}>
              {lista.map((u, i) => (
                <View key={u.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono={u.rol === 'socio' ? 'card' : u.rol === 'recepcion' ? 'qr-code' : 'ribbon'}
                    texto={u.id === yo?.id ? `${u.nombre} (tú)` : u.nombre}
                    detalle={`@${u.usuario} · ${NOMBRE_ROL[u.rol]}${u.socio ? ` · ${u.socio}` : ''}`}
                    derecha={u.activo ? <Insignia texto="Activo" tono="exito" /> : <Insignia texto="Inactivo" tono="neutro" />}
                    onPress={
                      u.id === yo?.id
                        ? undefined
                        : () => {
                            setErrorClave(null);
                            setClaveNueva('');
                            setSocioNuevo(u.socio ?? '');
                            setElegido(u);
                          }
                    }
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>
          {otros.length === 0 ? (
            <Aviso
              titulo="Todavía no hay más cuentas"
              mensaje="Crea una cuenta para cada persona de la recepción (registra ingresos, da de alta y cobra) o para un socio que quiera ver su carnet, sus asistencias y sus pagos."
              imagen={imagenes.vacios.usuarios}
              accion="Crear cuenta"
              iconoAccion="person-add"
              onAccion={abrirNuevo}
            />
          ) : (
            <Aparece indice={1} style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Recepción y socios" subtitulo="Recepción: ingresos, altas, cobros y congelamientos. Socio: su carnet, asistencias y pagos." />
              <BotonDegradado texto="Crear otra cuenta" icono="person-add" variante="contorno" onPress={abrirNuevo} />
            </Aparece>
          )}
        </>
      )}

      <HojaApp visible={!!form} titulo="Nueva cuenta" subtitulo="Entra en este mismo teléfono" onCerrar={() => setForm(null)}>
        {form ? (
          <View style={{ gap: espacios.l, paddingTop: espacios.m }}>
            <Campo
              etiqueta="Nombre completo"
              icono="person"
              placeholder="Ej.: Marco Antelo"
              value={form.nombre}
              onChangeText={(t) => setForm({ ...form, nombre: t })}
              error={errores.nombre}
              autoCapitalize="words"
            />
            <Campo
              etiqueta="Usuario"
              icono="at"
              placeholder="Ej.: marco"
              value={form.usuario}
              onChangeText={(t) => setForm({ ...form, usuario: t })}
              error={errores.usuario}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Campo etiqueta="Contraseña" icono="lock-closed" placeholder="Mínimo 6 caracteres" value={form.clave} onChangeText={(t) => setForm({ ...form, clave: t })} error={errores.clave} secreto />
            <Chips<Formulario['rol']> etiqueta="Tipo de cuenta" valor={form.rol} onCambiar={(rol) => setForm({ ...form, rol })} opciones={[{ valor: 'recepcion', texto: 'Recepción', icono: 'qr-code-outline' }, { valor: 'socio', texto: 'Socio', icono: 'card-outline' }]} />
            {form.rol === 'socio' ? <Campo etiqueta="Código del socio" icono="card" placeholder="Ej.: S0003" value={form.socio} onChangeText={(t) => setForm({ ...form, socio: t })} error={errores.socio} autoCapitalize="characters" ayuda="Está en su ficha y en su carnet." /> : null}
            <BotonDegradado texto="Crear cuenta" icono="checkmark" onPress={crear} cargando={guardando} />
          </View>
        ) : null}
      </HojaApp>

      <HojaApp visible={!!elegido} titulo={elegido?.nombre ?? ''} subtitulo={elegido ? `@${elegido.usuario}` : undefined} onCerrar={() => setElegido(null)}>
        {elegido ? (
          <View style={{ gap: espacios.l, paddingTop: espacios.m }}>
            <Campo etiqueta="Contraseña nueva" icono="key" placeholder="Mínimo 6 caracteres" value={claveNueva} onChangeText={setClaveNueva} error={errorClave} secreto />
            <BotonDegradado texto="Cambiar contraseña" icono="key" onPress={nuevaClave} />
            {elegido.rol === 'socio' ? (
              <>
                <Campo etiqueta="Código del socio enlazado" icono="card" placeholder="Ej.: S0003" value={socioNuevo} onChangeText={setSocioNuevo} autoCapitalize="characters" />
                <BotonDegradado texto="Guardar enlace" icono="link-outline" variante="contorno" onPress={() => void guardarEnlace()} />
              </>
            ) : null}
            <BotonDegradado
              texto={elegido.activo ? 'Desactivar cuenta' : 'Activar cuenta'}
              icono={elegido.activo ? 'person-remove-outline' : 'person-add-outline'}
              variante={elegido.activo ? 'peligro' : 'contorno'}
              onPress={() => void alternar(elegido)}
            />
          </View>
        ) : null}
      </HojaApp>
    </Pantalla>
  );
}
