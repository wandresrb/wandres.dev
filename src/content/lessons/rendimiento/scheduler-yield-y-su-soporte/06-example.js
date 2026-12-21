/**
 * Cede el hilo principal. Devuelve una promesa que se resuelve
 * cuando el navegador ha tenido ocasion de atender al usuario.
 */
export const ceder = (() => {
  // 1. La API correcta, donde existe
  if (typeof globalThis.scheduler?.yield === 'function') {
    return () => globalThis.scheduler.yield();
  }
  // 2. postTask con prioridad de usuario visible: sin sujetado, con prioridad
  if (typeof globalThis.scheduler?.postTask === 'function') {
    return () => globalThis.scheduler.postTask(() => {}, { priority: 'user-visible' });
  }
  // 3. MessageChannel: sin sujetado de 4 ms, a diferencia de setTimeout
  const canal = new MessageChannel();
  const cola = [];
  canal.port1.onmessage = () => cola.shift()?.();
  return () => new Promise((resolver) => {
    cola.push(resolver);
    canal.port2.postMessage(null);
  });
})();
