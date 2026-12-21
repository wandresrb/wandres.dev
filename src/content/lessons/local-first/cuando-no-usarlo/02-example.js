// El worker arranca en paralelo con todo lo demas, no despues
const worker = new Worker(new URL("./db.worker.js", import.meta.url), {
  type: "module",
});

// Y la interfaz no espera por el: se dibuja y luego se entera
render(estadoInicialSinBase());
