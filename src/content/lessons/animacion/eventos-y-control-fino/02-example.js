const anim = el.animate(kf, { duration: 800, iterations: 4 });

anim.addEventListener('finish', () => console.log('terminada'));
anim.addEventListener('cancel', () => console.log('cancelada'));
// o con las propiedades: anim.onfinish = ..., anim.oncancel = ...
