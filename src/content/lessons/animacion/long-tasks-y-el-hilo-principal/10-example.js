function bloquear(ms = 1500) {
  const fin = performance.now() + ms;
  // Bucle ocupado: no hay forma de ceder, el hilo esta secuestrado.
  while (performance.now() < fin) {
    Math.sqrt(Math.random());
  }
  console.log(`hilo principal bloqueado ${ms} ms`);
}

// Lanza la animacion, espera a que este en marcha, y bloquea.
document.querySelector("#abrir").click();
setTimeout(() => bloquear(1500), 200);
