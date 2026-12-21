// Ejecutor de ciclos para sesiones de memoria: repite y avisa cuando parar
async function ejecutarCiclo(ciclo, vueltas = 10, pausaMs = 150) {
  console.log('Ejecutando', vueltas, 'ciclos...');
  const t0 = performance.now();
  for (let i = 1; i <= vueltas; i++) {
    await ciclo(i);
    await new Promise(r => setTimeout(r, pausaMs));
  }
  // Dos fotogramas de margen para que se completen desmontajes diferidos
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  console.log('Hecho en', Math.round(performance.now() - t0), 'ms.');
  console.log('Ahora: fuerza la recoleccion y toma la instantanea.');
}

// Ejemplo de ciclo real: abrir un panel y cerrarlo, con esperas explicitas
const cicloAbrirCerrar = async () => {
  document.querySelector('[data-abrir-detalle]')?.click();
  await new Promise(r => setTimeout(r, 200));
  document.querySelector('[data-cerrar-detalle]')?.click();
  await new Promise(r => setTimeout(r, 200));
};

window.ejecutarCiclo = ejecutarCiclo;
window.cicloAbrirCerrar = cicloAbrirCerrar;
console.log('Usa: await ejecutarCiclo(cicloAbrirCerrar, 10)');
