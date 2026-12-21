// Arrays paralelos: una clave y un índice al draw real.
const claves  = new Uint32Array(draws.length);
const indices = new Uint32Array(draws.length);

for (let i = 0; i < draws.length; i++) {
  const d = draws[i];
  claves[i]  = clave(d.pass, d.pipeline, d.material, d.malla);
  indices[i] = i;
}
