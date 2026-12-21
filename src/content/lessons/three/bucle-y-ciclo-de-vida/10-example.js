const barra = document.querySelector('#progreso');

function frame() {
  // Escritura directa: cero reconciliaciones
  barra.style.setProperty('--avance', String(recorrido.t));
  renderer.render(scene, camera);
}
