/** Regreso seguro: si la pantalla se abrió directo (enlace, aviso o recarga), vuelve a una ruta fija. */
import { router, type Href } from 'expo-router';

export function volver(alternativa: Href = '/'): void {
  if (router.canGoBack()) router.back();
  else router.replace(alternativa);
}
