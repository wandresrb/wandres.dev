// Bloquea el hilo principal durante tres segundos.
// Si durante ese tiempo la pagina se desplaza, el desplazamiento
// lo lleva el compositor y el problema esta en otro sitio.
setTimeout(() => {
  const t = performance.now();
  console.log('Bloqueando el hilo principal. Intenta desplazarte ahora.');
  while (performance.now() - t < 3000) {}
  console.log('Desbloqueado.');
}, 1500);
