canvas.addEventListener('keydown', e => {
  const orden = escena.orden;
  const actual = orden.indexOf(escena.interaccion.resaltado);
  switch (e.key) {
    case 'ArrowRight': case 'ArrowDown':
      enfocar(orden[Math.min(orden.length - 1, actual + 1)]); e.preventDefault(); break;
    case 'ArrowLeft': case 'ArrowUp':
      enfocar(orden[Math.max(0, actual - 1)]); e.preventDefault(); break;
    case 'Home': enfocar(orden[0]); e.preventDefault(); break;
    case 'End':  enfocar(orden[orden.length - 1]); e.preventDefault(); break;
    case 'Enter': case ' ':
      if (escena.interaccion.resaltado !== null) {
        alternarSeleccion(escena.interaccion.resaltado);
        e.preventDefault();
      }
      break;
  }
});

function enfocar(id) {
  if (id === undefined) return;
  reserva.querySelector(`button[data-id="${id}"]`)?.focus();
}
