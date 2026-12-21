const precio = signal(100)
const subtotal = computed(() => precio() * cantidad())  // rama izquierda
const iva = computed(() => precio() * 0.21)             // rama derecha
const total = computed(() => subtotal() + iva())        // reconvergencia
