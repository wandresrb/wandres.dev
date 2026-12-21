// anti-patron: espejar un signal en otro con un efecto
const [nombre, setNombre] = createSignal("Ada");
const [saludo, setSaludo] = createSignal("");
createEffect(() => setSaludo(`Hola ${nombre()}`));

// idiomatico: una derivacion pura, sin estado duplicado
const saludo = createMemo(() => `Hola ${nombre()}`);
