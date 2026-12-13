#!/usr/bin/env bash
# Crea los issues del plan de SocioFit. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Membresías y vencimientos" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo quién vence en los próximos 7 días. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Ingreso con QR" --body "Fase 2: Núcleo de la propuesta. Criterio: Escanear el QR registra una sola asistencia. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Alerta de inactividad" --body "Fase 2: Núcleo de la propuesta. Criterio: Aparecen los socios sin asistir desde el plazo configurado. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Mensaje de recuperación" --body "Fase 3: Diferenciador. Criterio: Se abre WhatsApp con un mensaje y queda anotado el contacto. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Indicador de renovación" --body "Fase 3: Diferenciador. Criterio: Veo cuántos vencidos renovaron en el mes. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
