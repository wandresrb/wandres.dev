const t = document.startViewTransition(mutar);

// MAL: cualquier interrupcion normal ensucia la consola
await t.ready;
animarPseudos();
