function textoCalado(ctx, imagen, texto, x, y, ancho, alto) {
  const capa = document.createElement('canvas');
  capa.width = ancho; capa.height = alto;
  const c = capa.getContext('2d');

  // 1. La imagen que se vera dentro de las letras
  c.drawImage(imagen, 0, 0, ancho, alto);

  // 2. Conservar solo donde hay texto
  c.globalCompositeOperation = 'destination-in';
  c.font = '900 96px system-ui';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#000';                  // el color da igual: solo cuenta el alfa
  c.fillText(texto, ancho / 2, alto / 2);

  ctx.drawImage(capa, x, y);
  capa.width = capa.height = 0;
}
