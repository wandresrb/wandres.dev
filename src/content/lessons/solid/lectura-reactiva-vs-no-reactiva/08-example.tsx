import { untrack } from "solid-js";

createEffect(() => {
  const a = count();                 // dependencia
  const b = untrack(() => other());  // lectura sin dependencia
  console.log(a, b);                 // se re-ejecuta con count, no con other
});
