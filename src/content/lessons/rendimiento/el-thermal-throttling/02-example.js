// Sonda de degradacion. Trabajo pequeno y fijo, cada 30 segundos,
// solo con la pagina visible y en tiempo libre.
const TRABAJO = 40000;

function pulso() {
  const t = performance.now();
  let s = 0;
  for (let i = 0; i < TRABAJO; i++) s += Math.sqrt(i) * 1.0000001;
  return { ms: performance.now() - t, s };
}

export function vigilarDegradacion(alCambiar) {
  let referencia = null;
  let ultimo = null;

  const tomar = () => {
    if (document.visibilityState !== 'visible') return;
    const { ms } = pulso();
    if (referencia === null) {
      referencia = ms;
      return;
    }
    const factor = ms / referencia;
    // Cambio significativo respecto a la ultima notificacion.
    if (ultimo === null || Math.abs(factor - ultimo) > 0.15) {
      ultimo = factor;
      alCambiar({ factor: Number(factor.toFixed(2)), msActual: Math.round(ms) });
    }
  };

  const programar = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(tomar, { timeout: 2000 });
    else tomar();
  };

  programar();
  return setInterval(programar, 30000);
}
