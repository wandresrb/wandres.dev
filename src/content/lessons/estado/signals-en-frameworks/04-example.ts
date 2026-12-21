// Preact Signals: acceso por .value
const contar = signal(0);
const doble = computed(() => contar.value * 2);
contar.value += 1;
console.log(doble.value);
