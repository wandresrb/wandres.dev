const [n, setN] = createSignal(2);

// derivacion barata: una funcion basta, se recalcula al leerse
const doble = () => n() * 2;

// derivacion cara o compartida: memoiza, se recalcula solo si n cambia
const pesado = createMemo(() => costoso(n()));

// efecto secundario: sincroniza con el mundo exterior
createEffect(() => localStorage.setItem("n", String(n())));
