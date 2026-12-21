// Comprueba empiricamente que factor esta aplicado ahora mismo
(() => {
  const cargaDeTrabajo = () => {
    let x = 0;
    for (let i = 0; i < 2e6; i++) x += Math.sqrt(i) % 7;
    return x;
  };

  cargaDeTrabajo();   // calentamiento

  const medidas = [];
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    cargaDeTrabajo();
    medidas.push(performance.now() - t0);
  }
  medidas.sort((a, b) => a - b);
  const mediana = medidas[2];

  const REFERENCIA = Number(localStorage.getItem('__referencia_cpu') || 0);
  console.log('Mediana de esta ejecucion:', Math.round(mediana), 'ms');

  if (!REFERENCIA) {
    localStorage.setItem('__referencia_cpu', String(mediana));
    console.log('Guardada como referencia sin ralentizacion.');
    console.log('Activa ahora la ralentizacion y vuelve a ejecutar este fragmento.');
  } else {
    console.log('Referencia guardada:', Math.round(REFERENCIA), 'ms');
    console.log('Factor efectivo aplicado:', (mediana / REFERENCIA).toFixed(2) + 'x');
    console.log('Para reiniciar: localStorage.removeItem("__referencia_cpu")');
  }
})();
