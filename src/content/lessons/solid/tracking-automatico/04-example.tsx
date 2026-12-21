const [precio, setPrecio] = createSignal(100);
const [iva, setIva] = createSignal(0.21);
const total = createMemo(() => precio() * (1 + iva()));

createEffect(() => console.log("total", total())); // reacciona a precio e iva
