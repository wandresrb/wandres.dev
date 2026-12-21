// El invariante global pasa a ser una suma de invariantes locales.
function reservar(unidades) {
  if (miCuota >= unidades) {
    miCuota -= unidades;         // sin coordinar: mi parte es solo mia
    registrarConsumoLocal(unidades);
    return { ok: true, coordinado: false };
  }
  // Solo aqui aparece el primer camino, y solo cuando se agota la porcion.
  return pedirMasCuotaAlGrupo(unidades);
}
