# Estado del código

## Ya funciona
- Listado y alta de socio: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con asistencias, contactos y "días sin asistir": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Tablas en `src/db/schema.ts`; formularios y consultas en `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Planes reutilizables y renovación
- [ ] Ingreso con QR
- [ ] Alerta de inactividad en el listado
- [ ] Mensaje de recuperación
- [ ] Indicador de renovación

## Cómo empezar
```bash
npm install
npx expo start
```
