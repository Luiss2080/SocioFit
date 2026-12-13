# SocioFit: especificación

Estado: propuesta, aún sin construir.

## Propuesta de valor
Detecta socios que dejaron de asistir y ayuda a contactarlos antes de que no renueven.

## Cliente objetivo
Gimnasios y academias.

## Problema (hipótesis por validar)
Los socios se van sin avisar.

## Funciones de la primera versión
- Membresías y vencimientos
- Ingreso con QR
- Alerta de inactividad
- Mensaje de recuperación
- Indicador de renovación

## Datos principales
socios, planes, membresias, ingresos, contactos

## Criterios de aceptación
- [ ] Un socio sin asistir el plazo configurado aparece en alerta
- [ ] El QR vencido se rechaza
- [ ] Se registra el resultado del contacto

## Fuera de alcance
- Rutinas y nutrición
- Control de torniquetes

## Arquitectura
React Native + Expo con SQLite local. Lo que se comparte entre varias personas o dispositivos (enlaces, sincronización, avisos remotos) necesita un servidor, todavía por definir.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.
