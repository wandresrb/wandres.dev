// Lo que escribes
let n = $state(0);
let doble = $derived(n * 2);
n++;

// La forma de lo que se ejecuta, esquematizada
const n = crearFuente(0);
const doble = crearDerivada(() => leer(n) * 2);
escribir(n, leer(n) + 1);
