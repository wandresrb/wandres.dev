const [a, setA] = createSignal(1);
const doble = createMemo(() => a() * 2);
const cuadruple = createMemo(() => doble() * 2);

setA(5);          // marca doble y cuadruple como sucios; nadie corre aun
cuadruple();      // tira: valida doble (recomputa a 10) y luego cuadruple (20)
// cada nodo se recalcula una sola vez, de arriba abajo, en el orden correcto
