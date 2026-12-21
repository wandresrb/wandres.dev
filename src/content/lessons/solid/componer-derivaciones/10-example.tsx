const [email, setEmail] = createSignal("");
const [pass, setPass] = createSignal("");

const emailOk = createMemo(() => /.+@.+/.test(email()));
const passOk = createMemo(() => pass().length >= 8);
const puedeEnviar = createMemo(() => emailOk() && passOk());

// Rellenar ambos campos de golpe estabiliza el grafo una vez:
batch(() => { setEmail("a@b.co"); setPass("secreto12"); });
// emailOk, passOk y puedeEnviar se asientan juntos; el boton no parpadea.
