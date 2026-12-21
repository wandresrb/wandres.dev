function suscribir(store: EventTarget): Disposable {
  const ac = new AbortController();
  store.addEventListener("cambio", () => actualizar(), { signal: ac.signal });
  return { [Symbol.dispose]: () => ac.abort() }; // la baja, empaquetada
}

function trabajo(store: EventTarget) {
  using sub = suscribir(store); // se dará de baja sola al terminar
  // ...trabaja con la suscripción activa durante todo este bloque...
} // aquí corre sub[Symbol.dispose]() de forma automática y en orden LIFO
