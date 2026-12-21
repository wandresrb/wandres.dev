const bloquear = (ms) => { const f = performance.now() + ms; while (performance.now() < f); };
setTimeout(() => bloquear(1200), 300);
