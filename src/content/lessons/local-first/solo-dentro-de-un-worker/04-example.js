const enWorker =
  typeof WorkerGlobalScope !== 'undefined' &&
  self instanceof WorkerGlobalScope;

if (!enWorker) {
  throw new Error('La capa de datos debe instanciarse dentro de un Worker');
}
