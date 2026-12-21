const oculto = new OffscreenCanvas(ancho * dpr, alto * dpr);
const octx = oculto.getContext('2d', { willReadFrequently: true });

const colorDeId = (i) =>
  `rgb(${(i >> 16) & 255}, ${(i >> 8) & 255}, ${i & 255})`;

function pintarMapa() {
  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  octx.clearRect(0, 0, ancho, alto);
  marcas.forEach((m, i) => {
    octx.fillStyle = colorDeId(i + 1);      // el 0 se reserva para el fondo
    octx.fill(m.ruta);
  });
}

function aciertoPorColor(cssX, cssY) {
  const p = octx.getImageData(cssX * dpr, cssY * dpr, 1, 1).data;
  const id = (p[0] << 16) | (p[1] << 8) | p[2];
  return id === 0 ? null : marcas[id - 1];
}
