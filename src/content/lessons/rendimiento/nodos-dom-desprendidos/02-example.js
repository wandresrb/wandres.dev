// Repro minima. Ejecutar en cualquier pagina.
let referencia = null;

function crearYDestruir() {
  const panel = document.createElement('div');
  for (let i = 0; i < 500; i++) {
    const fila = document.createElement('div');
    fila.textContent = 'fila ' + i;
    panel.appendChild(fila);
  }
  document.body.appendChild(panel);

  // Guardamos una hoja cualquiera del arbol.
  referencia = panel.lastElementChild;

  panel.remove(); // fuera del documento... pero no de la memoria
}

crearYDestruir();
// En el panel de memoria: filtra por "Detached". Veras 501 nodos,
// no uno. El camino de retenedores sale de `referencia`.
