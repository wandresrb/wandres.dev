const [n, setN] = createSignal(0);

// MAL: captura n al crear el handler, se queda con el valor inicial
const inc = ((v) => () => setN(v + 1))(n());

// BIEN: lee n cuando se dispara el evento
const inc2 = () => setN(n() + 1);
