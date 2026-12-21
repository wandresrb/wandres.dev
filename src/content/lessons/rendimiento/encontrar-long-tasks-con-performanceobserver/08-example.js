const resumen = {
  n: 0,               // numero de tareas largas
  total: 0,           // suma de duraciones
  bloqueo: 0,         // suma de excesos sobre 50
  max: 0,             // la peor
  porInvocador: new Map(),
};

function acumular(entradas) {
  for (const e of entradas) {
    const d = e.duration;
    resumen.n++;
    resumen.total += d;
    resumen.bloqueo += Math.max(0, d - 50);
    if (d > resumen.max) resumen.max = d;
    for (const s of e.scripts ?? []) {
      const clave = `${s.invoker ?? '?'}|${s.sourceFunctionName ?? '?'}`;
      resumen.porInvocador.set(clave, (resumen.porInvocador.get(clave) ?? 0) + s.duration);
    }
  }
}

const tipo = /* la deteccion de arriba */ 'long-animation-frame';
new PerformanceObserver((l) => acumular(l.getEntries())).observe({ type: tipo, buffered: true });

function enviar() {
  if (!resumen.n) return;
  const cuerpo = JSON.stringify({
    ruta: location.pathname,
    n: resumen.n,
    totalMs: Math.round(resumen.total),
    bloqueoMs: Math.round(resumen.bloqueo),
    maxMs: Math.round(resumen.max),
    // Solo los cinco peores invocadores: suficiente para actuar, barato de enviar
    top: [...resumen.porInvocador.entries()]
      .sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([k, v]) => ({ k, ms: Math.round(v) })),
    memoriaGB: navigator.deviceMemory ?? null,
    nucleos: navigator.hardwareConcurrency ?? null,
  });
  navigator.sendBeacon('/telemetria/bloqueo', cuerpo);
  resumen.n = 0; resumen.total = 0; resumen.bloqueo = 0; resumen.max = 0;
  resumen.porInvocador.clear();
}

addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') enviar();
});
addEventListener('pagehide', enviar);
