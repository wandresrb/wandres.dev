const anim = el.animate(kf, 1000);
await anim.ready;

anim.currentTime;                     // ~16, avanzando
document.timeline.currentTime;        // el reloj del documento, en ms
anim.startTime;                       // el ancla
