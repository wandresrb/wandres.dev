// Antes de hidratar: capturar y guardar
const pendientes = [];
document.addEventListener('click', (e) => {
  if (window.__hidratado) return;
  const boton = e.target.closest('[data-accion]');
  if (!boton) return;
  e.preventDefault();
  pendientes.push({ accion: boton.dataset.accion, elemento: boton });
  boton.dataset.estado = 'pendiente';        // respuesta visual inmediata
}, { capture: true });

// Al terminar de hidratar: reproducir
export function alTerminarHidratacion() {
  window.__hidratado = true;
  for (const p of pendientes) {
    delete p.elemento.dataset.estado;
    p.elemento.click();
  }
  pendientes.length = 0;
}
