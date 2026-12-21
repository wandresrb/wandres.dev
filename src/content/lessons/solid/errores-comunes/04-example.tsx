import { untrack } from "solid-js";

createEffect(() => {
  const i = item();
  setTotal(untrack(total) + i); // lee total sin suscribirse
});
