// Reinicio de sesion: deja el origen como recien visitado
(async () => {
  const informe = {};

  const registros = await navigator.serviceWorker?.getRegistrations?.() ?? [];
  informe.serviceWorkers = registros.length;
  await Promise.all(registros.map(r => r.unregister()));

  const nombres = await caches.keys();
  informe.caches = nombres.length;
  await Promise.all(nombres.map(n => caches.delete(n)));

  informe.localStorage = localStorage.length;
  informe.sessionStorage = sessionStorage.length;
  localStorage.clear();
  sessionStorage.clear();

  const bases = await indexedDB.databases?.() ?? [];
  informe.indexedDB = bases.length;
  await Promise.all(bases.map(b => new Promise(res => {
    const req = indexedDB.deleteDatabase(b.name);
    req.onsuccess = req.onerror = req.onblocked = () => res();
  })));

  // Las cookies del propio dominio legibles desde JavaScript
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  informe.cookies = cookies.length;
  for (const c of cookies) {
    const nombre = c.split('=')[0];
    document.cookie = nombre + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  }

  console.table([informe]);
  console.log('Estado eliminado. Recarga y comprueba si el sintoma sigue.');
  console.log('Si ha desaparecido, el problema depende del estado persistente.');
})();
