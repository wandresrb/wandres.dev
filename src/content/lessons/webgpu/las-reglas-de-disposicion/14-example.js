// Desplazamientos en BYTES, calculados con las tres reglas.
const FOCO = {
  posicion:   0,
  radio:      12,
  color:      16,
  intensidad: 28,
  direccion:  32,
  angulo:     44,
  tamano:     48,
};

function escribirFoco(vistaBytes, indice, foco) {
  const base = indice * FOCO.tamano;
  const f = new Float32Array(vistaBytes.buffer, vistaBytes.byteOffset + base, FOCO.tamano / 4);
  f[0] = foco.posicion[0];  f[1] = foco.posicion[1];  f[2] = foco.posicion[2];
  f[3] = foco.radio;
  f[4] = foco.color[0];     f[5] = foco.color[1];     f[6] = foco.color[2];
  f[7] = foco.intensidad;
  f[8] = foco.direccion[0]; f[9] = foco.direccion[1]; f[10] = foco.direccion[2];
  f[11] = foco.angulo;
}
