// TC39 Signals: el dialecto neutral, propiedad de nadie
const contar = new Signal.State(0);
const doble = new Signal.Computed(() => contar.get() * 2);
contar.set(contar.get() + 1);
console.log(doble.get());
