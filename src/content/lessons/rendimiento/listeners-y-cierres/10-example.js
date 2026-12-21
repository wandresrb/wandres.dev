const señal = AbortSignal.any([
  this.#control.signal,
  AbortSignal.timeout(8000),
]);
const respuesta = await fetch('/api/lento', { signal: señal });
