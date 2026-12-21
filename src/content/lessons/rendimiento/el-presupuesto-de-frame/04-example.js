function medirFluidez(duracionMs = 3000) {
  return new Promise((resolver) => {
    const intervalos = [];
    let previo = performance.now();
    const fin = previo + duracionMs;
    requestAnimationFrame(function paso(t) {
      intervalos.push(t - previo);
      previo = t;
      if (t < fin) requestAnimationFrame(paso);
      else {
        const objetivo = intervalos.slice().sort((a, b) => a - b)[Math.floor(intervalos.length / 2)];
        const perdidos = intervalos.filter((d) => d > objetivo * 1.5).length;
        resolver({
          fotogramas: intervalos.length,
          perdidos,
          porcentajePerdido: +((perdidos / intervalos.length) * 100).toFixed(1),
          peorIntervalo: +Math.max(...intervalos).toFixed(1),
        });
      }
    });
  });
}
