// 1. Agrupamiento
const a = senal(1), b = senal(2);
let n = 0;
efecto(() => { a(); b(); n++; });
lote(() => { a.set(10); b.set(20); });
console.assert(n === 2);

// 2. Reentrancia: anidar no vacia dos veces
let m = 0;
const c = senal(0);
efecto(() => { c(); m++; });
lote(() => { c.set(1); lote(() => c.set(2)); c.set(3); });
console.assert(m === 2);

// 3. Cascada: un efecto que escribe propaga en el mismo vaciado
const x = senal(0), y = senal(0);
const log = [];
efecto(() => { log.push('x=' + x()); if (x() < 3) y.set(x()); });
efecto(() => log.push('y=' + y()));
x.set(1);
console.assert(log.join() === 'x=0,y=0,x=1,y=1');
