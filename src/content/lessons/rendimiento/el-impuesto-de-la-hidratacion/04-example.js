const inicio = performance.now();
let interactiva = false;

addEventListener(
  'click',
  (evento) => {
    if (interactiva) return;
    navigator.sendBeacon('/rum', JSON.stringify({
      tipo: 'clic-perdido',
      msDesdeInicio: Math.round(performance.now() - inicio),
      objetivo: evento.target.closest('[data-id]')?.dataset.id
             ?? evento.target.tagName,
    }));
  },
  { capture: true }   // en captura: llega antes que cualquier manejador
);

export function marcarInteractiva() {
  interactiva = true;
}
