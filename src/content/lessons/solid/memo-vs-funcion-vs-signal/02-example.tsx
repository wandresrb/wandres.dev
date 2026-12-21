const [n, setN] = createSignal(1);
const doble = () => n() * 2; // reactiva, sin caché

createEffect(() => console.log(doble())); // el effect depende de n
