const anim = el.animate(kf, 800);

// Cosas que solo son posibles porque hay un objeto
anim.pause();
anim.currentTime = 400;
anim.playbackRate = -1;
anim.play();
await anim.finished;
