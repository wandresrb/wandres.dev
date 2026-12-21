// Solid: acceso por llamada a funcion
const [contar, setContar] = createSignal(0);
const doble = createMemo(() => contar() * 2);
setContar(contar() + 1);
console.log(doble());
