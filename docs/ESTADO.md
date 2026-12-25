# Estado del código

## Ya funciona
- **Cuentas y roles** (dueño, recepción, socio) con sesión local, cada gimnasio con su propia base: `src/auth.tsx`, `src/db/cuentas.ts`.
- **Socios** con foto, documento, teléfono, objetivo y favoritos; lista con filtros por estado, búsqueda sin tildes y orden; ficha con membresías, pagos, asistencias y contactos: `app/socios.tsx`, `app/socio/[id].tsx`, `app/socio-form.tsx`.
- **Planes** mensual, trimestral, por clases y anual (alta, edición, archivo): `app/planes.tsx`, `app/plan-form.tsx`.
- **Membresías y vencimientos** (HU-01): renovar con cobro y recibo PDF; renovar antes extiende desde el vencimiento actual (RP-01); congelar hasta 60 días y descongelar corriendo el vencimiento: `app/membresias-y-vencimientos.tsx`, `app/renovar/[id].tsx`, `app/congelar/[id].tsx`.
- **Ingreso con QR** (HU-02): carnet digital con QR firmado por el gimnasio, escáner con cámara y alternativa de ingreso manual del código; dos lecturas en la misma hora cuentan una vez (RP-02): `app/ingreso-qr.tsx`, `app/carnet.tsx`.
- **Alerta de inactividad** (HU-03): plazo configurable; un plan vencido o congelado no alerta (RP-03): `app/alerta-inactividad.tsx`.
- **Mensaje de recuperación** (HU-04): WhatsApp con el mensaje armado y el contacto anotado; no repetir antes de 7 días (RP-04): `app/mensaje-recuperacion.tsx`.
- **Indicador de renovación** (HU-05): vencidos, renovados y porcentaje por mes; sin vencimientos no divide entre cero (RP-05): `app/indicador-renovacion.tsx`.
- **Informes** de asistencia y cobros en PDF y CSV, historial de asistencias y pagos, avisos, respaldo y restauración, ayuda, reclamos, tema claro/oscuro y tamaño de letra.
- Pruebas de las reglas en `src/lib/__tests__/` y `src/ui/__tests__/`.

## Falta
- Verificación manual en un teléfono Android real, APK y piloto con clientes.
- Imágenes definitivas de Codex (las actuales son provisionales, ver [IMAGENES-CODEX.md](IMAGENES-CODEX.md)).

## Siguiente (ver [PLAN.md](PLAN.md))
- [x] Editar y borrar registros
- [x] Planes reutilizables y renovación
- [x] Ingreso con QR
- [x] Alerta de inactividad en el listado
- [x] Mensaje de recuperación
- [x] Indicador de renovación

## Cómo empezar
```bash
npm install
npm run web   # http://localhost:8100
```
Cuentas de prueba en [CREDENCIALES.md](CREDENCIALES.md).
