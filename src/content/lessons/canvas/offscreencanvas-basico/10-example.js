async function generarTarjeta(titulo, subtitulo) {
  const lienzo = new OffscreenCanvas(1200, 630);
  const c = lienzo.getContext('2d');

  const g = c.createLinearGradient(0, 0, 1200, 630);
  g.addColorStop(0, '#1e1e2e');
  g.addColorStop(1, '#313244');
  c.fillStyle = g;
  c.fillRect(0, 0, 1200, 630);

  c.fillStyle = '#cdd6f4';
  c.font = '700 72px system-ui';
  c.fillText(titulo, 80, 300);
  c.fillStyle = '#89b4fa';
  c.font = '400 36px system-ui';
  c.fillText(subtitulo, 80, 370);

  return lienzo.convertToBlob({ type: 'image/png' });
}

const blob = await generarTarjeta('Canvas y SVG', 'Guía completa');
const url = URL.createObjectURL(blob);
// ... usar la url y despues URL.revokeObjectURL(url)
