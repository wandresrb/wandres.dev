const [nombre, setNombre] = createSignal("Ada");
const [apellido, setApellido] = createSignal("Lovelace");

const completo = createMemo(() => `${nombre()} ${apellido()}`);
const inicial = createMemo(() => completo()[0].toUpperCase());
const saludo = createMemo(() => `Hola, ${completo()}`);
