// idea de la implementacion de onMount
import { createEffect, untrack } from "solid-js";

function onMount(fn) {
  createEffect(() => untrack(fn));   // sin lecturas rastreadas: corre una vez
}
