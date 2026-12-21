// Tras una compilacion correcta en la rama principal.
const MARGEN = 1.05;   // se permite un 5 % de holgura sobre lo real

function apretar(limites, reales) {
  const nuevos = { ...limites };
  for (const [clave, real] of Object.entries(reales)) {
    const propuesto = Math.ceil(real * MARGEN);
    if (propuesto < nuevos[clave]) {
      console.log(`Trinquete ${clave}: ${nuevos[clave]} -> ${propuesto}`);
      nuevos[clave] = propuesto;
    }
  }
  return nuevos;
}
