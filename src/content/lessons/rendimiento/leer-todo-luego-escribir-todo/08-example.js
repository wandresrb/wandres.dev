import { medir, mutar } from './planificador.js';

function colocarTooltip(boton, tooltip) {
  medir(() => {
    const r = boton.getBoundingClientRect();
    const alto = tooltip.offsetHeight;
    mutar(() => {
      tooltip.style.transform =
        'translate(' + r.left + 'px,' + (r.bottom + 8) + 'px)';
      tooltip.style.visibility = 'visible';
      // El alto medido decide si cabe debajo o hay que voltearlo arriba.
      if (r.bottom + 8 + alto > window.innerHeight) {
        tooltip.style.transform =
          'translate(' + r.left + 'px,' + (r.top - alto - 8) + 'px)';
      }
    });
  });
}
