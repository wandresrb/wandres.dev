// En vez de esto
efecto(() => { total.set(elementos().reduce(sumar, 0)); });

// Esto
const total = memo(() => elementos().reduce(sumar, 0));
