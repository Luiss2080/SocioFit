/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/, cabeceras/, decor/, bienvenida/, ilustraciones/, vacios/ y planes/ (catálogo).
 */
import type { ImageSourcePropType } from 'react-native';

import type { TipoPlan } from '../lib/membresias';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    socios: require('../../assets/images/vacios/vacio-socios.png'),
    vencimientos: require('../../assets/images/vacios/vacio-vencimientos.png'),
    inactivos: require('../../assets/images/vacios/vacio-inactivos.png'),
    asistencias: require('../../assets/images/vacios/vacio-asistencias.png'),
    pagos: require('../../assets/images/vacios/vacio-pagos.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
  },
  bienvenida: {
    socios: require('../../assets/images/bienvenida/bienvenida-socios.png'),
    escanear: require('../../assets/images/bienvenida/bienvenida-escanear.png'),
    recuperar: require('../../assets/images/bienvenida/bienvenida-recuperar.png'),
  },
  ilustraciones: {
    sinCamara: require('../../assets/images/ilustraciones/sin-camara.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    renovacion: require('../../assets/images/ilustraciones/renovacion.png'),
    congelar: require('../../assets/images/ilustraciones/congelar.png'),
    carnet: require('../../assets/images/ilustraciones/carnet.png'),
    pago: require('../../assets/images/ilustraciones/pago.png'),
  },
} as const;

/** Catálogo de tipos de plan: una ilustración por tipo. */
const PLANES: Record<TipoPlan, ImageSourcePropType> = {
  mensual: require('../../assets/images/planes/mensual.png'),
  trimestral: require('../../assets/images/planes/trimestral.png'),
  clases: require('../../assets/images/planes/clases.png'),
  anual: require('../../assets/images/planes/anual.png'),
};

export const imagenPlan = (tipo: string | null | undefined): ImageSourcePropType => PLANES[(tipo ?? 'mensual') as TipoPlan] ?? PLANES.mensual;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
