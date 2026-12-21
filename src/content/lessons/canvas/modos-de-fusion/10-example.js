/** Devuelve un canvas con la foto virada y con un brillo superpuesto. */
function componer(foto, ancho, alto) {
  const base = document.createElement('canvas');
  base.width = ancho; base.height = alto;
  const c = base.getContext('2d');

  // Capa 1: la foto
  c.drawImage(foto, 0, 0, ancho, alto);

  // Capa 2: virado con soft-light
  c.globalCompositeOperation = 'soft-light';
  const virado = c.createLinearGradient(0, 0, ancho, alto);
  virado.addColorStop(0, '#f9e2af');
  virado.addColorStop(1, '#585b70');
  c.fillStyle = virado;
  c.fillRect(0, 0, ancho, alto);

  // Capa 3: vinetado con multiply
  c.globalCompositeOperation = 'multiply';
  const vineta = c.createRadialGradient(
    ancho / 2, alto / 2, Math.min(ancho, alto) * 0.3,
    ancho / 2, alto / 2, Math.max(ancho, alto) * 0.75);
  vineta.addColorStop(0, '#ffffff');
  vineta.addColorStop(1, '#6c6f85');
  c.fillStyle = vineta;
  c.fillRect(0, 0, ancho, alto);

  // Capa 4: destello con screen
  c.globalCompositeOperation = 'screen';
  const destello = c.createRadialGradient(
    ancho * 0.25, alto * 0.2, 0, ancho * 0.25, alto * 0.2, ancho * 0.5);
  destello.addColorStop(0, 'rgba(249,226,175,0.5)');
  destello.addColorStop(1, 'rgba(249,226,175,0)');
  c.fillStyle = destello;
  c.fillRect(0, 0, ancho, alto);

  c.globalCompositeOperation = 'source-over';
  return base;
}
