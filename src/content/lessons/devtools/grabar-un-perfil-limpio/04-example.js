// Una medida que aparece en una pista propia del panel de rendimiento
function medirEnPistaPropia(nombre, pista, inicio, fin, color = 'primary') {
  performance.measure(nombre, {
    start: inicio,
    end: fin,
    detail: {
      devtools: {
        dataType: 'track-entry',
        track: pista,
        color,
        properties: [['duracion aproximada', Math.round(fin - inicio) + ' ms']]
      }
    }
  });
}

// Uso: envuelve cualquier trabajo que quieras ver separado
async function conMedida(nombre, pista, fn) {
  const t0 = performance.now();
  try { return await fn(); }
  finally { medirEnPistaPropia(nombre, pista, t0, performance.now()); }
}

// Ejemplo ejecutable
await conMedida('Hidratar lista', 'Mi aplicacion', async () => {
  const t = performance.now();
  while (performance.now() - t < 40) { /* trabajo simulado */ }
});
