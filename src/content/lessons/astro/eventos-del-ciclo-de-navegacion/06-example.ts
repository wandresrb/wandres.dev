document.addEventListener('astro:before-preparation', (event) => {
  // 'forward' al avanzar, 'back' al pulsar atras
  document.documentElement.dataset.direccion = event.direction;
});
