// Almacen minimo compartido entre islas: quien llega tarde ve el valor actual
export function crearSenal(inicial) {
let valor = inicial;
const oyentes = new Set();
return {
    get: () => valor,
    set(v) { valor = v; for (const f of oyentes) f(v); },
    suscribir(f) { f(valor); oyentes.add(f); return () => oyentes.delete(f); },
};
}
