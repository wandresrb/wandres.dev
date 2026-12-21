// Signal (Angular / propuesta TC39): siempre hay un valor AHORA
const contador = signal(0);
contador();            // 0  -> lectura sincrona, siempre da algo
contador.set(1);       // escritura directa
const doble = computed(() => contador() * 2);  // derivacion memoizada

// Observable: una secuencia en el TIEMPO, sin valor presente garantizado
const clics$ = fromEvent(boton, 'click');   // aun no hay ningun valor
clics$.subscribe((e) => console.log(e));    // los valores llegaran... o no
