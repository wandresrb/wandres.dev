const a = senal(1), b = senal(2);
let n = 0;
efecto(() => { a(); b(); n++; });     // n = 1
lote(() => { a.set(10); b.set(20); });
console.assert(n === 2);              // una sola reejecucion, no dos
