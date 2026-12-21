// Ralentiza todas las transiciones y animaciones CSS de la pagina
(() => {
  const estilo = document.createElement('style');
  estilo.id = 'ralentizador';
  estilo.textContent = `
    *, *::before, *::after {
      animation-duration: 4s !important;
      animation-delay: 0s !important;
      transition-duration: 4s !important;
      transition-delay: 0s !important;
    }`;
  document.head.append(estilo);
  window.quitarRalentizador = () => {
    document.getElementById('ralentizador')?.remove();
    console.log('Ralentizador retirado.');
  };
  console.log('Todo a cuatro segundos. Ejecuta quitarRalentizador() para volver.');
})();
