// Una animacion declarada integramente en CSS, controlada desde JS.
const caja = document.querySelector('.caja');
const [anim] = caja.getAnimations();

anim.pause();
anim.currentTime = 500;      // milisegundos dentro del efecto
anim.playbackRate = -1;      // ahora corre hacia atras
anim.play();

anim.finished.then(() => console.log('terminada'));
