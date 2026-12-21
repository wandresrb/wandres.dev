// un conjunto reutilizado, no un worker por tarea
const nucleos = Math.min(navigator.hardwareConcurrency || 4, 4);
const libres = Array.from({ length: nucleos }, crearWorker);
const cola = [];

function encargar(tarea) {
  return new Promise((resolve) => {
    cola.push({ tarea, resolve });
    repartir();
  });
}
