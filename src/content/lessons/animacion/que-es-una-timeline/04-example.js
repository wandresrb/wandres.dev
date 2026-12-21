const efecto = new KeyframeEffect(el, { opacity: [0, 1] }, { duration: 500 });
const anim = new Animation(efecto, null);

anim.play();
anim.playState;     // 'running'
anim.currentTime;   // null
