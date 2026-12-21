const [filas, setFilas] = createSignal([10, 20, 30]);

// crece: se ANADE un nodo en la posicion 3, los otros no se tocan
setFilas([10, 20, 30, 40]);

// cambia un valor: el nodo 0 se queda, su signal pasa de 10 a 99
setFilas((f) => [99, ...f.slice(1)]);

// mengua: se RETIRA el ultimo nodo y se limpia su owner
setFilas((f) => f.slice(0, 2));
