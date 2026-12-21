// Vue y Angular: computed cachea y se recalcula solo si cambian sus dependencias
const completo = computed(() => `${nombre.value} ${apellido.value}`);

// Svelte 5: $derived es una expresion reactiva, no un estado que mantener
let completo = $derived(`${nombre} ${apellido}`);

// Solid y Signals TC39: la derivacion es un valor calculado, jamas almacenado
const completo = createMemo(() => `${nombre()} ${apellido()}`);
