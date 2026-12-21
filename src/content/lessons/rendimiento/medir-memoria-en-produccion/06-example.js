const MEDIA_MS = 5 * 60 * 1000; // una medida cada cinco minutos de media

function intervaloExponencial(media) {
  // Transformada inversa: -ln(U) * media da una exponencial de esa media.
  return -Math.log(Math.random()) * media;
}

async function medirYProgramar() {
  await new Promise((r) => setTimeout(r, intervaloExponencial(MEDIA_MS)));

  try {
    const resultado = await performance.measureUserAgentSpecificMemory();
    navigator.sendBeacon(
      '/rum/memoria',
      JSON.stringify({
        bytes: resultado.bytes,
        desglose: resultado.breakdown.map((b) => ({
          bytes: b.bytes,
          tipos: b.types,
        })),
        ruta: location.pathname,
        segundosDeSesion: Math.round(performance.now() / 1000),
        memoriaDispositivo: navigator.deviceMemory ?? null,
        nucleos: navigator.hardwareConcurrency ?? null,
      })
    );
  } catch (error) {
    if (error.name === 'SecurityError') return; // sin aislamiento: abandona
    throw error;
  }

  medirYProgramar();
}

if (typeof performance.measureUserAgentSpecificMemory === 'function') {
  medirYProgramar();
}
