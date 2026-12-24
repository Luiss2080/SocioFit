import { calcularRenovacion, estadoMembresia, permiteIngreso, validarCongelar, validarPlan, vencimientoAlDescongelar } from '../membresias';

const m = (desde: string, hasta: string, extra = {}) => ({ desde, hasta, estado: 'activa', ...extra });

describe('estado de la membresía', () => {
  it('distingue al día, por vencer, vencida, congelada, sin clases y futura', () => {
    expect(estadoMembresia(m('2026-12-01', '2026-12-31'), '2026-12-10')).toBe('activa');
    expect(estadoMembresia(m('2026-12-01', '2026-12-16'), '2026-12-10')).toBe('por_vencer');
    expect(estadoMembresia(m('2026-11-01', '2026-12-09'), '2026-12-10')).toBe('vencida');
    expect(estadoMembresia(m('2026-12-01', '2026-12-31', { estado: 'congelada' }), '2026-12-10')).toBe('congelada');
    expect(estadoMembresia(m('2026-12-01', '2026-12-31', { clases_total: 8, clases_usadas: 8 }), '2026-12-10')).toBe('sin_clases');
    expect(estadoMembresia(m('2026-12-20', '2027-01-19'), '2026-12-10')).toBe('futura');
  });
  it('solo al día y por vencer dejan entrar', () => {
    expect(permiteIngreso('activa')).toBe(true);
    expect(permiteIngreso('por_vencer')).toBe(true);
    expect(permiteIngreso('vencida')).toBe(false);
    expect(permiteIngreso('congelada')).toBe(false);
  });
});

describe('RP-01 renovación', () => {
  it('renovar antes extiende desde el vencimiento actual', () => {
    expect(calcularRenovacion('2026-12-15', '2026-12-10', 30)).toEqual({ desde: '2026-12-16', hasta: '2027-01-14', extendida: true });
  });
  it('si ya venció, empieza hoy', () => {
    expect(calcularRenovacion('2026-12-01', '2026-12-10', 30)).toEqual({ desde: '2026-12-10', hasta: '2027-01-08', extendida: false });
    expect(calcularRenovacion(null, '2026-12-10', 1)).toEqual({ desde: '2026-12-10', hasta: '2026-12-10', extendida: false });
  });
});

describe('congelar', () => {
  it('valida días y estado', () => {
    expect(validarCongelar(m('2026-12-01', '2026-12-31'), '2026-12-10', 10)).toBeNull();
    expect(validarCongelar(m('2026-12-01', '2026-12-31'), '2026-12-10', 61)).toMatch(/60/);
    expect(validarCongelar(m('2026-11-01', '2026-12-01'), '2026-12-10', 5)).toMatch(/vigente/);
  });
  it('al descongelar corre el vencimiento los días congelados', () => {
    expect(vencimientoAlDescongelar('2026-12-31', '2026-12-10', '2026-12-20')).toEqual({ hasta: '2027-01-10', dias: 10 });
  });
});

it('valida el formulario de plan por clases', () => {
  expect(validarPlan({ nombre: 'Clases', precio: '150', dias: '30', tipo: 'clases', clases: '' })).toEqual({ clases: 'Completa este campo' });
  expect(validarPlan({ nombre: '', precio: '-1', dias: '0', tipo: 'mensual', clases: '' })).toHaveProperty('nombre');
});
