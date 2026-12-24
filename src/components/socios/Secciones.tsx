/** Secciones de la ficha del socio: membresías, pagos y contactos. */
import { View } from 'react-native';

import type { Contacto } from '../../db/asistencias';
import { nombreMetodo, type Membresia, type Pago } from '../../db/membresias';
import { fechaCorta } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { bs } from '../../lib/informes';
import { estadoMembresia } from '../../lib/membresias';
import { nombreResultado } from '../../lib/recuperacion';
import { imagenPlan } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Hoja, OpcionHoja, Separador, TituloSeccion } from '../ui';
import { EstadoSocio } from './EstadoSocio';

export function SeccionMembresias({ lista, onElegir }: { lista: Membresia[]; onElegir: (m: Membresia) => void }) {
  const hoy = hoyISO();
  return (
    <Hoja relleno={espacios.l}>
      <TituloSeccion titulo="Membresías" subtitulo="Toca una para ver sus opciones" />
      {lista.length === 0 ? <Text className="py-m text-[13.5px] text-gris">Todavía no tiene ninguna membresía.</Text> : null}
      {lista.map((m, i) => (
        <View key={m.id}>
          {i > 0 ? <Separador /> : null}
          <OpcionHoja
            icono="calendar"
            imagen={imagenPlan(m.tipo)}
            texto={m.plan}
            detalle={`${fechaCorta(m.desde)} al ${fechaCorta(m.hasta)} · ${bs(m.precio)}${m.clases_total != null ? ` · ${m.clases_usadas}/${m.clases_total} clases` : ''}`}
            derecha={<EstadoSocio estado={estadoMembresia(m, hoy)} />}
            onPress={() => onElegir(m)}
          />
        </View>
      ))}
    </Hoja>
  );
}

export function SeccionPagos({ lista, onElegir, onVerTodos }: { lista: Pago[]; onElegir: (p: Pago) => void; onVerTodos: () => void }) {
  return (
    <Hoja relleno={espacios.l}>
      <TituloSeccion titulo="Pagos" subtitulo="Toca uno para ver el recibo" accion={lista.length ? 'Ver todos' : undefined} onAccion={onVerTodos} />
      {lista.length === 0 ? <Text className="py-m text-[13.5px] text-gris">Sin pagos registrados.</Text> : null}
      {lista.slice(0, 4).map((p, i) => (
        <View key={p.id}>
          {i > 0 ? <Separador /> : null}
          <OpcionHoja
            icono={p.anulado ? 'close-circle' : 'receipt'}
            texto={p.concepto}
            detalle={`${fechaCorta(p.fecha)} · ${nombreMetodo(p.metodo)}${p.anulado ? ' · anulado' : ''}`}
            derecha={<Text className={`font-extra text-[15px] ${p.anulado ? 'text-gris line-through' : 'text-tinta'}`}>{bs(p.monto)}</Text>}
            onPress={() => onElegir(p)}
          />
        </View>
      ))}
    </Hoja>
  );
}

export function SeccionContactos({ lista, onNuevo }: { lista: Contacto[]; onNuevo?: () => void }) {
  return (
    <Hoja relleno={espacios.l}>
      <TituloSeccion titulo="Contactos de recuperación" subtitulo="Mensajes y su resultado" accion={onNuevo ? 'Escribir' : undefined} onAccion={onNuevo} />
      {lista.length === 0 ? <Text className="py-m text-[13.5px] text-gris">Nadie le escribió todavía.</Text> : null}
      {lista.slice(0, 4).map((c, i) => (
        <View key={c.id}>
          {i > 0 ? <Separador /> : null}
          <OpcionHoja icono="chatbubbles" texto={nombreResultado(c.resultado)} detalle={`${fechaCorta(c.fecha)} · ${c.canal === 'whatsapp' ? 'WhatsApp' : 'En persona'}`} />
        </View>
      ))}
    </Hoja>
  );
}
