// Deja esto en la consola durante una sesion de uso real.
const muestras = [];
setInterval(() => {
  if (!performance.memory) return;
  muestras.push({
    t: Math.round(performance.now() / 1000),
    mb: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1),
  });
  console.clear();
  console.table(muestras.slice(-20));
}, 5000);
