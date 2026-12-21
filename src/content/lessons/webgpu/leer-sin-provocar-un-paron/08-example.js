setInterval(() => {
  if (lector.saltadas > 0) {
    console.warn(`lecturas saltadas: ${lector.saltadas} - el anillo va justo`);
    lector.saltadas = 0;
  }
}, 5000);
