// Purga por niveles, del mas fino al mas grueso
const purga = {
  async entrada(nombreCache, url) {
    const cache = await caches.open(nombreCache);
    const borrado = await cache.delete(url);
    console.log(borrado ? 'Entrada eliminada:' : 'No estaba en cache:', url);
    return borrado;
  },

  async porPatron(nombreCache, patron) {
    const cache = await caches.open(nombreCache);
    const claves = await cache.keys();
    const coinciden = claves.filter(k => patron.test(k.url));
    await Promise.all(coinciden.map(k => cache.delete(k)));
    console.log('Eliminadas', coinciden.length, 'entradas que coinciden con', patron);
    return coinciden.length;
  },

  async cache(nombre) {
    const ok = await caches.delete(nombre);
    console.log(ok ? 'Cache eliminada: ' + nombre : 'No existia: ' + nombre);
    return ok;
  },

  async todasLasCaches() {
    const nombres = await caches.keys();
    await Promise.all(nombres.map(n => caches.delete(n)));
    console.log('Eliminadas', nombres.length, 'caches:', nombres.join(', '));
    return nombres.length;
  },

  async todoElOrigen() {
    const registros = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registros.map(r => r.unregister()));
    await this.todasLasCaches();
    localStorage.clear();
    sessionStorage.clear();
    const bases = await indexedDB.databases?.() ?? [];
    await Promise.all(bases.map(b => new Promise(res => {
      const req = indexedDB.deleteDatabase(b.name);
      req.onsuccess = req.onerror = req.onblocked = () => res();
    })));
    console.log('Estado del origen eliminado. Recarga para empezar de cero.');
  }
};

window.purga = purga;
console.log('Disponible: purga.entrada, purga.porPatron, purga.cache, purga.todasLasCaches, purga.todoElOrigen');
