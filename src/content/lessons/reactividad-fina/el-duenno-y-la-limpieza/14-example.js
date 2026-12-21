// 1. Cascada: los hijos se desechan antes que el padre
const orden = [];
const tirar = raiz((desecha) => {
  alLimpiar(() => orden.push('padre'));
  efecto(() => { alLimpiar(() => orden.push('hijo')); });
  return desecha;
});
tirar();
console.assert(orden.join() === 'hijo,padre');

// 2. Limpieza entre reejecuciones
const a = senal(0);
const log = [];
raiz(() => efecto(() => {
  const v = a();
  alLimpiar(() => log.push('limpio ' + v));
  log.push('corre ' + v);
}));
a.set(1); a.set(2);
console.assert(log.join() === 'corre 0,limpio 0,corre 1,limpio 1,corre 2');

// 3. Una raiz no rastrea lo de fuera
const b = senal(0);
let n = 0;
efecto(() => { n++; raiz(() => b()); });
b.set(1);
console.assert(n === 1);
