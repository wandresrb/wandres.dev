// 1. Reactividad basica y deduplicacion por igualdad
const log = [];
const a = senal(1);
efecto(() => log.push(a()));
a.set(2); a.set(2); a.set(3);
console.assert(JSON.stringify(log) === '[1,2,3]');

// 2. Dependencias condicionales: el grafo cambia en cada ejecucion
const cond = senal(true), x = senal('x'), y = senal('y');
const l2 = [];
efecto(() => l2.push(cond() ? x() : y()));
y.set('Y');            // no dispara: no hay arista con y
cond.set(false);       // dispara y cambia de rama
x.set('X');            // ya no dispara: la arista con x se desato
console.assert(JSON.stringify(l2) === '["x","Y"]');

// 3. Leer sin rastrear
const b = senal(1), c = senal(1);
let n = 0;
efecto(() => { b(); sinSeguir(() => c()); n++; });
c.set(9);
console.assert(n === 1);
