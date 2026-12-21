let Epoca = 0;

function detectorDeGlitches(motor) {
  const vecesPorEpoca = new Map();
  motor.alEjecutar = (nodo) => {
    const clave = `${nodo.nombre}:${Epoca}`;
    const n = (vecesPorEpoca.get(clave) ?? 0) + 1;
    vecesPorEpoca.set(clave, n);
    if (n > 1) console.warn(`glitch: ${nodo.nombre} evaluado ${n} veces en la epoca ${Epoca}`);
  };
}
