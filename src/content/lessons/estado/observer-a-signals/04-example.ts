const precio = signal(10);
const cantidad = signal(2);

const total = computed(() => precio() * cantidad()); // deps detectadas al leer
effect(() => console.log("total", total()));         // se re-ejecuta si total cambia

precio.set(12); // total se recalcula y el effect corre, sin cablear nada
