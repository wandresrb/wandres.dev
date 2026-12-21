const t0 = performance.now();
renderizar(spec);
telemetria('grafico.render', { ms: performance.now() - t0, marcas: spec.barras.length });
