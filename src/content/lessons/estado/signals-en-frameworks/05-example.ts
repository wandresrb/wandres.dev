// Vue: ref y computed, acceso por .value en el script
const contar = ref(0);
const doble = computed(() => contar.value * 2);
contar.value += 1;
console.log(doble.value);
