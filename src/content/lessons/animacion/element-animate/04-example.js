// Lo que animate() hace por dentro, escrito a mano
const efecto = new KeyframeEffect(barra, keyframes, opciones);
const anim = new Animation(efecto, document.timeline);
anim.play();
