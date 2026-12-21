const a = computed(() => b())   // a depende de b
const b = computed(() => a())   // b depende de a: ciclo
// al leer cualquiera de los dos, un sistema serio lanza:
// RangeError: cyclic dependency detected
