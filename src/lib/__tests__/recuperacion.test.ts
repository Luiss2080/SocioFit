import { calcularInactivos, indicadorRenovacion, puedeContactar, telefonoWhatsApp } from '../recuperacion';

const vigente = { desde: '2026-11-20', hasta: '2026-12-31', estado: 'activa' };

describe('inactivos (RP-03)', () => {
  it('alerta a quien pasó el plazo, pero no a vencidos ni congelados', () => {
    const r = calcularInactivos(
      [
        { id: 1, nombre: 'Ana', ultimaAsistencia: '2026-11-25T08:00:00', membresia: vigente, ultimoContacto: null },
        { id: 2, nombre: 'Beto', ultimaAsistencia: '2026-12-09T08:00:00', membresia: vigente, ultimoContacto: null },
        { id: 3, nombre: 'Caro', ultimaAsistencia: '2026-11-01T08:00:00', membresia: { ...vigente, estado: 'congelada' }, ultimoContacto: null },
        { id: 4, nombre: 'Dani', ultimaAsistencia: null, membresia: { ...vigente, hasta: '2026-12-01' }, ultimoContacto: null },
      ],
      '2026-12-10',
      10,
    );
    expect(r.map((x) => x.nombre)).toEqual(['Ana']);
    expect(r[0].dias).toBe(15);
  });
});

it('RP-04: no repetir contacto antes de 7 días', () => {
  expect(puedeContactar('2026-12-07T10:00:00', '2026-12-10')).toEqual({ permitido: false, faltan: 4 });
  expect(puedeContactar('2026-12-03T10:00:00', '2026-12-10').permitido).toBe(true);
  expect(puedeContactar(null, '2026-12-10').permitido).toBe(true);
});

it('RP-05: sin vencimientos en el mes el porcentaje queda vacío', () => {
  const todas = [
    { id: 1, socio_id: 1, desde: '2026-10-01', hasta: '2026-11-10', estado: 'activa' },
    { id: 2, socio_id: 1, desde: '2026-11-11', hasta: '2026-12-10', estado: 'activa' },
    { id: 3, socio_id: 2, desde: '2026-10-05', hasta: '2026-11-04', estado: 'activa' },
  ];
  expect(indicadorRenovacion(todas, '2026-11', '2026-12-10')).toEqual({ vencieron: 2, renovaron: 1, porcentaje: 50, sinRenovar: 1 });
  expect(indicadorRenovacion(todas, '2026-08', '2026-12-10').porcentaje).toBeNull();
});

it('arma el teléfono para WhatsApp', () => {
  expect(telefonoWhatsApp('7123-4567')).toBe('59171234567');
  expect(telefonoWhatsApp('123')).toBeNull();
});
