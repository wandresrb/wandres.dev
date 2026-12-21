// El barrido: sin metadatos, sin analisis, sin sorpresas
async function alConfirmar(version) {
  for (const s of suscripciones.values()) {
    const filas = await db.consultar(s.sql, s.params);
    s.entregar(filas, version);
  }
}
