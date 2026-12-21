async function cambiarTema(nuevo) {
  const raiz = document.documentElement;
  raiz.dataset.sinTransiciones = '';
  raiz.dataset.tema = nuevo;

  // Fuerza un evento de cambio de estilo para que el nuevo tema
  // se compute sin transiciones activas.
  getComputedStyle(raiz).transitionProperty;

  delete raiz.dataset.sinTransiciones;
}
