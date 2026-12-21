const valor: number = leer();                  // 1 valor, ya, sincrono
const lista: Iterable<number> = [1, 2, 3];     // N valores, pull, sincrono
const futuro: Promise<number> = pedirNum();    // 1 valor, async, eager
const flujo$: Observable<number> = clics$;     // N valores, async, push
