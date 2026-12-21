const efecto = new KeyframeEffect(
  document.querySelector('.tarjeta'),
  { transform: ['scale(1)', 'scale(1.06)'], opacity: [1, 0.9] },
  { duration: 300, easing: 'ease-out', fill: 'both', composite: 'add' }
);

const anim = new Animation(efecto, document.timeline);
anim.play();
