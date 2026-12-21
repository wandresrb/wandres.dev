// En el cliente: leer el desglose que ha enviado el borde.
new PerformanceObserver((lista) => {
  for (const entrada of lista.getEntries()) {
    if (!entrada.serverTiming?.length) continue;
    const tramos = Object.fromEntries(
      entrada.serverTiming.map((t) => [t.name, t.duration])
    );
    const red = entrada.responseStart - entrada.requestStart;
    console.log(new URL(entrada.name).pathname, {
      ...tramos,
      redSinServidor: Math.round(red - (tramos.borde || 0)),
    });
  }
}).observe({ type: 'resource', buffered: true });
