const menu = panel.animate(
  { transform: ['translateX(-100%)', 'translateX(0)'] },
  { duration: 280, fill: 'both' }
);

boton.addEventListener('click', () => menu.reverse());
