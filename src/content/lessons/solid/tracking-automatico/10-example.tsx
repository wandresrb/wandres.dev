import { untrack } from "solid-js";

createEffect(() => {
  const q = consulta();                 // dependencia real
  const t = untrack(() => tema());      // se lee, pero no reactiva
  registrar(q, t);
});
