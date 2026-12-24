import { anchoCelda } from '../diseno';
import { leerTextos, PREFERENCIAS_INICIALES } from '../preferencias';

describe('preferencias', () => {
  it('sin nada guardado quedan las iniciales', () => {
    expect(leerTextos({})).toEqual(PREFERENCIAS_INICIALES);
  });
  it('lee los interruptores guardados', () => {
    const p = leerTextos({ bienvenida: '1', sonido: '0', continuo: '0' });
    expect(p.bienvenida).toBe(true);
    expect(p.sonido).toBe(false);
    expect(p.continuo).toBe(false);
    expect(p.vibrar).toBe(true);
  });
  it('un tema o tamaño desconocido vuelve al inicial', () => {
    const p = leerTextos({ tema: 'rosado', tamanoTexto: 'enorme' });
    expect(p.tema).toBe('sistema');
    expect(p.tamanoTexto).toBe('normal');
  });
  it('lee tema oscuro y letra grande', () => {
    const p = leerTextos({ tema: 'oscuro', tamanoTexto: 'grande' });
    expect(p.tema).toBe('oscuro');
    expect(p.tamanoTexto).toBe('grande');
  });
});

describe('diseño', () => {
  it('reparte el ancho en columnas con hueco', () => {
    expect(anchoCelda(700, 2, 20)).toBe(340);
    expect(anchoCelda(380, 1)).toBe(380);
  });
});
