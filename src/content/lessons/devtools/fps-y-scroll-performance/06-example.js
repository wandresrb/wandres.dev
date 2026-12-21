// Distribucion de duraciones de fotograma durante una interaccion
function medirFluidez(segundos = 5) {
  return new Promise(resolver => {
    const duraciones = [];
    let anterior = performance.now();
    const inicio = anterior;
    const paso = ahora => {
      duraciones.push(ahora - anterior);
      anterior = ahora;
      if (ahora - inicio < segundos * 1000) requestAnimationFrame(paso);
      else {
        const ordenadas = duraciones.slice().sort((a, b) => a - b);
        const p = q => ordenadas[Math.floor(ordenadas.length * q)] || 0;
        const largos = duraciones.filter(d => d > 32).length;
        console.table([{
          fotogramas: duraciones.length,
          medianaMs: +p(0.5).toFixed(1),
          p95Ms: +p(0.95).toFixed(1),
          peorMs: +ordenadas.at(-1).toFixed(1),
          fotogramasLargos: largos,
          porcentajeLargos: +(100 * largos / duraciones.length).toFixed(1)
        }]);
        resolver(duraciones);
      }
    };
    console.log('Desplázate o interactua durante', segundos, 'segundos.');
    requestAnimationFrame(paso);
  });
}

await medirFluidez(5);
