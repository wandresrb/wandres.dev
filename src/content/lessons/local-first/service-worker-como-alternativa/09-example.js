// El Service Worker actua de centralita: no guarda estado, solo enruta
self.addEventListener('message', (e) => {
  if (e.data.tipo !== 'conéctame-con-el-lider') return;
  e.waitUntil((async () => {
    const idLider = await leerLiderDeIndexedDB();      // el estado vive en disco
    const todos = await self.clients.matchAll({ type: 'window' });
    const lider = todos.find((c) => c.id === idLider);
    if (lider) lider.postMessage({ tipo: 'nuevo-seguidor' }, [e.ports[0]]);
  })());
});
