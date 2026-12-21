const anim = el.animate(kf, 600);
await anim.ready;
anim.startTime = document.timeline.currentTime + 1000;  // empieza dentro de 1s
