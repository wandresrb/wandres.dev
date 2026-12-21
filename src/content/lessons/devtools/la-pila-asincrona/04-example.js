const crearTarea = typeof console.createTask === 'function'
  ? console.createTask.bind(console)
  : (nombre) => ({ run: (fn) => fn() });
