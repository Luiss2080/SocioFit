# SocioFit: propuesta comercial

**Propuesta de valor:** Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.

**Cliente objetivo:** Gimnasios y academias.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Membresías y vencimientos
- [ ] Veo quién vence en los próximos 7 días.

### P-02 Ingreso con QR
- [ ] Escanear el QR registra una sola asistencia.

### P-03 Alerta de inactividad
- [ ] Aparecen los socios sin asistir desde el plazo configurado.

### P-04 Mensaje de recuperación
- [ ] Se abre WhatsApp con un mensaje y queda anotado el contacto.

### P-05 Indicador de renovación
- [ ] Veo cuántos vencidos renovaron en el mes.

## Servidor
Ninguna función planificada requiere servidor.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que gimnasios y academias tengan este problema y paguen por resolverlo.
