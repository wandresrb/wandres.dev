const [n, setN] = createSignal(1);
const doble = () => n() * 2; // reactiva, sin nodo, sin cache

createEffect(() => console.log(doble())); // el efecto depende de n
