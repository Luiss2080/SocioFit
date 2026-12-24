import { contenidoQR, esLecturaRepetida, leerCodigo, siguienteCodigo, validarIngreso } from '../ingreso';

const base = {
  clave: 'abc',
  socio: { id: 1, codigo_qr: 'S0001' },
  membresia: { desde: '2026-12-01', hasta: '2026-12-31', estado: 'activa' },
  ultimaAsistencia: null,
  ahora: new Date('2026-12-10T10:00:00Z'),
  hoy: '2026-12-10',
};

it('lee el QR firmado y el código simple', () => {
  const qr = contenidoQR('abc', 's0001');
  expect(leerCodigo(qr)).toMatchObject({ tipo: 'firmado', codigo: 'S0001' });
  expect(leerCodigo(' s0002 ')).toEqual({ tipo: 'simple', codigo: 'S0002' });
  expect(leerCodigo('  ')).toEqual({ tipo: 'vacio' });
});

it('rechaza un carnet con firma de otro gimnasio', () => {
  expect(validarIngreso({ ...base, leido: leerCodigo(contenidoQR('otra', 'S0001')) }).estado).toBe('firma');
  expect(validarIngreso({ ...base, leido: leerCodigo(contenidoQR('abc', 'S0001')) }).estado).toBe('valido');
});

it('rechaza vencida o congelada y sin membresía', () => {
  expect(validarIngreso({ ...base, leido: leerCodigo('S0001'), membresia: { ...base.membresia, hasta: '2026-12-05' } }).estado).toBe('vencida');
  expect(validarIngreso({ ...base, leido: leerCodigo('S0001'), membresia: { ...base.membresia, estado: 'congelada' } }).estado).toBe('congelada');
  expect(validarIngreso({ ...base, leido: leerCodigo('S0001'), membresia: null }).estado).toBe('sin_membresia');
  expect(validarIngreso({ ...base, leido: leerCodigo('S0009'), socio: null }).estado).toBe('desconocido');
});

it('RP-02: dos lecturas en la misma hora cuentan una vez', () => {
  expect(esLecturaRepetida('2026-12-10T09:30:00Z', base.ahora)).toBe(true);
  expect(esLecturaRepetida('2026-12-10T08:59:00Z', base.ahora)).toBe(false);
  expect(validarIngreso({ ...base, leido: leerCodigo('S0001'), ultimaAsistencia: '2026-12-10T09:30:00Z' }).estado).toBe('repetido');
});

it('genera el siguiente código libre', () => {
  expect(siguienteCodigo(['S0001', 'S0012', 'X9'])).toBe('S0013');
  expect(siguienteCodigo([])).toBe('S0001');
});
