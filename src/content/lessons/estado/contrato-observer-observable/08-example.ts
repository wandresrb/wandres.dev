const peticion$ = from(fetch('/api/datos'));  // NADA se ejecuta aún

peticion$.subscribe((d) => render(d));   // ahora sí: primera ejecución
peticion$.subscribe((d) => cache(d));    // OTRA ejecución completa: un segundo fetch
