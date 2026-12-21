const [contador, setContador] = createSignal(0);

// Cambia con cada tick, pero par/impar solo cambia a veces:
const esPar = createMemo(() => contador() % 2 === 0);

createEffect(() => console.log("par?", esPar()));
// El effect solo corre cuando esPar CAMBIA de valor,
// no en cada incremento del contador.
