// MAL: estado derivado en un signal
const [doble, setDoble] = createSignal(0);
createEffect(() => setDoble(n() * 2));
