const bucle = crearBucle((dt) => {
  x += 120 * dt;
  caja.style.transform = `translateX(${x}px)`;
  if (x > 600) return false;      // el bucle se detiene solo
});

bucle.arrancar();
