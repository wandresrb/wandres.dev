// Un planificador propio que si aparece en las pilas asincronas
const cola = [];

function encolar(nombre, fn) {
  const tarea = console.createTask(nombre);
  cola.push(() => tarea.run(fn));
}

function procesarCola() {
  while (cola.length) cola.shift()();
}

// Uso
encolar('guardar formulario', () => {
  throw new Error('fallo al guardar');
});
setTimeout(procesarCola, 100);
