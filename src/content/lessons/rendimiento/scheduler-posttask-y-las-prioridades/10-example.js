const tienePostTask = typeof globalThis.scheduler?.postTask === 'function';

export function programar(fn, { priority = 'user-visible', signal, delay = 0 } = {}) {
  if (tienePostTask) {
    return globalThis.scheduler.postTask(fn, { priority, signal, delay });
  }
  return new Promise((resolver, rechazar) => {
    const cancelar = () => rechazar(new DOMException('Aborted', 'AbortError'));
    if (signal?.aborted) return cancelar();
    signal?.addEventListener('abort', cancelar, { once: true });

    const ejecutar = () => {
      if (signal?.aborted) return;
      try { resolver(fn()); } catch (e) { rechazar(e); }
    };

    if (priority === 'background' && 'requestIdleCallback' in globalThis) {
      const id = requestIdleCallback(ejecutar, { timeout: 3000 });
      signal?.addEventListener('abort', () => cancelIdleCallback(id), { once: true });
    } else {
      const id = setTimeout(ejecutar, delay);
      signal?.addEventListener('abort', () => clearTimeout(id), { once: true });
    }
  });
}
