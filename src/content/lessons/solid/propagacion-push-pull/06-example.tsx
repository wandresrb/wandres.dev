const [n, setN] = createSignal(2);
const par = createMemo(() => n() % 2 === 0);       // PENDING/STALE segun n
const etiqueta = createMemo(() => par() ? "par" : "impar");

createEffect(() => console.log(etiqueta()));
// setN(4): n cambia -> par STALE, etiqueta PENDING, effect PENDING
//   pull: par recomputa -> sigue true -> NO notifica
//   etiqueta sigue PENDING, lookUpstream no halla cambios -> NO recomputa
//   el effect tampoco corre. Cero trabajo aguas abajo.
// setN(3): n cambia -> par STALE ...
//   pull: par recomputa -> false, CAMBIO -> marca etiqueta STALE
//   etiqueta recomputa -> "impar", CAMBIO -> effect corre una vez.
