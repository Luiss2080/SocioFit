import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "socio",
  resumen: {"etiqueta":"Días sin asistir","dinero":false,"sql":"SELECT COALESCE(CAST(julianday(date('now','localtime')) - julianday((SELECT MAX(fecha) FROM ingresos WHERE socio_id = ?)) AS INTEGER),0) AS v"},
  campos: [{"etiqueta":"Nombre del socio","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"},{"etiqueta":"Plan","tipo":"texto"},{"etiqueta":"Precio (Bs)","tipo":"positivo"},{"etiqueta":"Duración en días","tipo":"positivo"}],
  insertar: [{"sql":"INSERT INTO planes (nombre, precio, dias) VALUES (?, ?, ?)","args":[2,3,4]},{"sql":"INSERT INTO socios (nombre, telefono) VALUES (?, ?)","args":[0,1]},{"sql":"INSERT INTO membresias (socio_id, plan_id, inicio, fin) VALUES (?, (SELECT MAX(id) FROM planes), ?, date(?, '+' || ? || ' days'))","args":["prev","hoy","hoy",4]}],
  listar: "SELECT m.id, s.nombre AS titulo, p.nombre || ' · vence ' || m.fin AS detalle FROM membresias m JOIN socios s ON s.id = m.socio_id JOIN planes p ON p.id = m.plan_id ORDER BY m.fin",
  secciones: [{"titulo":"Asistencias","campos":[{"etiqueta":"Fecha (AAAA-MM-DD)","tipo":"fecha"}],"insertar":{"sql":"INSERT INTO ingresos (socio_id, fecha) SELECT socio_id, ? FROM membresias WHERE id = ? AND ? <= fin","args":[0,"id",0]},"listar":"SELECT i.id, i.fecha AS titulo, 'Ingreso' AS detalle FROM ingresos i JOIN membresias m ON m.socio_id = i.socio_id WHERE m.id = ? ORDER BY i.fecha DESC"},{"titulo":"Contactos","campos":[{"etiqueta":"Resultado del contacto","tipo":"texto"}],"insertar":{"sql":"INSERT INTO contactos (socio_id, resultado, fecha) SELECT socio_id, ?, ? FROM membresias WHERE id = ?","args":[0,"hoy","id"]},"listar":"SELECT c.id, c.resultado AS titulo, c.fecha AS detalle FROM contactos c JOIN membresias m ON m.socio_id = c.socio_id WHERE m.id = ? ORDER BY c.id DESC"}],
};
