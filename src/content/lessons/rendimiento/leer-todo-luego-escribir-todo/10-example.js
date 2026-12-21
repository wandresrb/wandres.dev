// Reaccionar a un cambio de tamano sin forzar layout nunca.
const ro = new ResizeObserver((entradas) => {
  for (const e of entradas) {
    // e.contentRect ya viene calculado: leerlo es un acceso a un campo.
    const columnas = Math.max(1, Math.floor(e.contentRect.width / 240));
    e.target.style.setProperty('--columnas', String(columnas));
  }
});
ro.observe(document.querySelector('.rejilla'));
