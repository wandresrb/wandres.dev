const [count, setCount] = createSignal(0);
const soloLectura = count;   // reparte lecturas y nada mas
// setCount queda encapsulado: nadie de fuera puede mutar el estado
