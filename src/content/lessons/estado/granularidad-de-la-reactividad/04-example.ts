// grano fino: el cambio invalida la expresion, no el componente
const n = signal(0)
const etiqueta = computed(() => formatear(n()))
effect(() => { nodoTexto.data = etiqueta() })  // solo esto corre al escribir n
