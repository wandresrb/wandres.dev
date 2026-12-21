async function procesarTodo(items) {
  for (const item of items) {
    procesar(item);
    await scheduler.yield();   // cede el hilo y vuelve pronto
  }
}
