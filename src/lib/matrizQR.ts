/** Matriz de un código QR (con la librería qrcode, JavaScript puro) convertida a un trazo SVG. */
import QRCode from 'qrcode';

/** Trazo SVG con un cuadrado por módulo negro, en unidades de módulo, más el tamaño total. */
export function trazoQR(texto: string): { d: string; tamano: number } {
  const { modules } = QRCode.create(texto, { errorCorrectionLevel: 'M' });
  const n = modules.size;
  let d = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (modules.data[y * n + x]) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return { d, tamano: n };
}
