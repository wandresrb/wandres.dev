tarjeta.addEventListener('pointerenter', () => {
  tarjeta.animate(
    { transform: ['translateY(0)', 'translateY(-20px)'] },
    { duration: 240, fill: 'forwards', composite: 'add' }
  );
});
