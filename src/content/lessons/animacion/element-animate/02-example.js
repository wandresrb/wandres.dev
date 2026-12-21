const barra = document.querySelector('.barra');

const anim = barra.animate(
  [ { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' } ],
  { duration: 600, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'forwards' }
);
