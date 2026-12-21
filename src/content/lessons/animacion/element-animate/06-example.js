const efecto = new KeyframeEffect(barra, keyframes, opciones);
const anim = new Animation(efecto, document.timeline);
// playState es 'idle'; no ocurre nada hasta que llames a play()
