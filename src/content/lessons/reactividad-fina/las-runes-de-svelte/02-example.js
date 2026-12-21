// Lo que escribes
let contador = $state(0);
let doble = $derived(contador * 2);

function incrementar() { contador += 1; }
$effect(() => { console.log(doble); });

// La forma de lo que se ejecuta, esquematizada
const contador = fuente(0);
const doble = derivada(() => leer(contador) * 2);

function incrementar() { escribir(contador, leer(contador) + 1); }
efecto(() => { console.log(leer(doble)); });
