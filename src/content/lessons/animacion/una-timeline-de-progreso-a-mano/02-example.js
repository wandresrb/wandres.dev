const barra = document.querySelector('.progreso');

const efecto = barra.animate(
  { transform: ['scaleX(0)', 'scaleX(1)'] },
  { duration: 1000, easing: 'linear', fill: 'both' }
);
efecto.pause();
efecto.currentTime = 0;
