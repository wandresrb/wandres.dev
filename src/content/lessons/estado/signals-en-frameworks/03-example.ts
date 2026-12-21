// Angular: acceso por llamada, escritura por set o update
const contar = signal(0);
const doble = computed(() => contar() * 2);
contar.set(contar() + 1);
console.log(doble());
