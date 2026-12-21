// Duracion real de la navegacion, para comparar con y sin precarga
const [nav] = performance.getEntriesByType('navigation');
navigator.sendBeacon('/metricas', JSON.stringify({
  ruta: location.pathname,
  duracion: Math.round(nav.duration),
}));
