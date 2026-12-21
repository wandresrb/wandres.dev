const anim = el.animate(kf, 500);
const p1 = anim.finished;

await p1;                    // se cumple
anim.play();                 // rebobina: la animacion deja de estar finished
const p2 = anim.finished;

console.log(p1 === p2);      // false: son promesas distintas
