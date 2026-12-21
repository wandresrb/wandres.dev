const anim = el.animate({ transform: ['translateX(0)', 'translateX(200px)'] },
  { duration: 1000, easing: 'linear', fill: 'both' });

setTimeout(() => {
  // A mitad de camino, cambia el destino sin reiniciar
  anim.effect.setKeyframes({ transform: ['translateX(0)', 'translateX(600px)'] });
}, 500);
