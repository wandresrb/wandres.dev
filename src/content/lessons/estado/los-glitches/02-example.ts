const a = signal(1)
const b = computed(() => a() + 1)     // b = a + 1
const c = computed(() => a() + b())   // c = a + b, o sea c = 2a + 1
