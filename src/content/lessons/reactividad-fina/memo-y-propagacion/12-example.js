// 1. El rombo, sin valores imposibles ni ejecuciones de mas
const a = senal(1);
const b = memo(() => a() + 1);
const c = memo(() => a() * 10);
const log = [];
efecto(() => log.push(b() + c()));
a.set(2);
console.assert(JSON.stringify(log) === '[12,23]');

// 2. El memo corta la cascada cuando su valor no cambia
const n = senal(1);
let veces = 0;
const par = memo(() => n() % 2 === 0);
efecto(() => { par(); veces++; });
n.set(3); n.set(5);
console.assert(veces === 1);

// 3. Pereza: el cuerpo no corre hasta que alguien lee
const d = senal(1);
let calculos = 0;
const m = memo(() => { calculos++; return d() * 2; });
console.assert(calculos === 0);
m(); d.set(2);
console.assert(calculos === 1);          // escribir no recalcula
console.assert(m() === 4 && calculos === 2);

// 4. QUIZA corta una cadena entera
const s = senal(1);
let c1 = 0, c2 = 0, e = 0;
const m1 = memo(() => { c1++; return s() > 0; });
const m2 = memo(() => { c2++; return m1() ? 'si' : 'no'; });
efecto(() => { m2(); e++; });
s.set(2); s.set(3);
console.assert(c1 === 3 && c2 === 1 && e === 1);
