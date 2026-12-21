const anim = el.animate(kf, 1000);
console.log(anim.startTime);       // null
await anim.ready;
console.log(anim.startTime);       // un numero, en la escala de document.timeline
