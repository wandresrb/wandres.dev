// Cuenta cuantas configuraciones distintas hay de verdad en la escena
function contarConfiguraciones(renderer) {
  const filas = renderer.info.programs.map((p) => ({
    usos: p.usedTimes,
    clave: p.cacheKey.slice(0, 80),
  }));
  console.table(filas);
  return filas.length;
}
