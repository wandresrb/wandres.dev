function bancoDeFotogramas(aplicar, fotogramas = 240) {
  return new Promise((resolver) => {
    const intervalos = [];
    let previo = performance.now();
    let i = 0;
    requestAnimationFrame(function paso(t) {
      intervalos.push(t - previo);
      previo = t;
      aplicar(i);
      if (++i < fotogramas) requestAnimationFrame(paso);
      else {
        const orden = intervalos.slice(2).sort((a, b) => a - b);
        resolver({
          mediana: +orden[Math.floor(orden.length * 0.5)].toFixed(2),
          p95: +orden[Math.floor(orden.length * 0.95)].toFixed(2),
          perdidos: intervalos.filter((d) => d > 20).length,
        });
      }
    });
  });
}

const caja = document.querySelector('#sujeto');

console.log('left     ', await bancoDeFotogramas((i) => { caja.style.left = `${i % 240}px`; }));
console.log('transform', await bancoDeFotogramas((i) => { caja.style.transform = `translateX(${i % 240}px)`; }));
console.log('bgcolor  ', await bancoDeFotogramas((i) => { caja.style.backgroundColor = i % 2 ? '#89b4fa' : '#a6e3a1'; }));
console.log('boxshadow', await bancoDeFotogramas((i) => { caja.style.boxShadow = `0 0 ${i % 60}px #1e1e2e`; }));
