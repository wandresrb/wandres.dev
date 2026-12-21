import { signal, computed, effect, batch } from '@preact/signals-core';

const contador = signal(0);
const doble = computed(() => contador.value * 2);
const tirar = effect(() => console.log(doble.value));

batch(() => { contador.value = 1; contador.value = 2; });
tirar();                                  // baja manual
contador.peek();                          // leer sin suscribirse
