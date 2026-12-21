let trabajadorPromesa = null;

export function obtenerTrabajador() {
  return (trabajadorPromesa ??= new Promise((resolver) => {
    const crear = () => resolver(new Worker(new URL('./datos.worker.js', import.meta.url), { type: 'module' }));
    if ('requestIdleCallback' in globalThis) requestIdleCallback(crear, { timeout: 2000 });
    else setTimeout(crear, 500);
  }));
}
