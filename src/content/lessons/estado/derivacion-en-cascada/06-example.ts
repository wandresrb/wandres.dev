// Diamante: a alimenta a b y a c; d se reune y depende de ambos
const a = signal(1);
const b = computed(() => a.value + 1);        // rama izquierda
const c = computed(() => a.value * 2);        // rama derecha
const d = computed(() => b.value + c.value);  // debe evaluarse UNA vez, con b y c coherentes
