// Vue / Angular / Solid / Signals TC39: sin array de dependencias
// La dependencia se rastrea sola al leer las senales dentro del cuerpo
const ordenadas = computed(() => filas.value.slice().sort(comparador));
// Evaluacion perezosa: solo se calcula al leerse y solo si algo cambio
