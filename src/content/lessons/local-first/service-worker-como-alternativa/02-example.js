// Dentro del Service Worker: sabe quien esta abierto y puede hablar con cada uno
const clientes = await self.clients.matchAll({
  type: 'window',
  includeUncontrolled: true,
});

for (const c of clientes) {
  c.postMessage({ tipo: 'aviso', url: c.url, visible: c.visibilityState });
}
