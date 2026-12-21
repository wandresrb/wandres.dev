const tarjeta = document.querySelector('.tarjeta');

// Flotacion permanente
tarjeta.animate(
  { transform: ['translateY(0)', 'translateY(-8px)', 'translateY(0)'] },
  { duration: 3000, iterations: Infinity, easing: 'ease-in-out' }
);

// Reaccion al puntero
tarjeta.addEventListener('pointerenter', () => {
  tarjeta.animate(
    { transform: ['translateY(0)', 'translateY(-20px)'] },
    { duration: 240, fill: 'forwards' }
  );
});
