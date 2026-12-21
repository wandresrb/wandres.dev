o.radio = Math.hypot(o.caja.ancho, o.caja.alto) / 2;   // una vez
const cerca = Math.hypot(x - o.centroX, y - o.centroY) <= o.radio + margen;
