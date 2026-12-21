// Notifica en cada escritura, coincida o no el valor:
const [ping, setPing] = createSignal(undefined, { equals: false });

createEffect(() => { ping(); disparar(); });
setPing(undefined); // el efecto corre igual, una y otra vez
