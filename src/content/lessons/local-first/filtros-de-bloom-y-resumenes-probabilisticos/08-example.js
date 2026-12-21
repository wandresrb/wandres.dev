// Restar dos estructuras celda a celda deja solo la diferencia
function restar(mia, suya) {
  return mia.map((c, i) => ({
    cuenta: c.cuenta - suya[i].cuenta,
    clave: c.clave ^ suya[i].clave,
    comprobacion: c.comprobacion ^ suya[i].comprobacion,
  }));
}

// Una celda es pura si contiene un solo elemento y su comprobacion cuadra
function esPura(celda) {
  return Math.abs(celda.cuenta) === 1 && hash(celda.clave) === celda.comprobacion;
}
