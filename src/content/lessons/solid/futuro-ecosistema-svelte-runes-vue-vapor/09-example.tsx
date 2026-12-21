// Solid: primitivos de runtime, funciones que puedes pasar y componer
const [n, setN] = createSignal(0);
const doble = createMemo(() => n() * 2);
