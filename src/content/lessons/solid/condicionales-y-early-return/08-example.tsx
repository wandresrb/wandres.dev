import { Switch, Match } from "solid-js";

<Switch fallback={<p>desconocido</p>}>
  <Match when={estado() === "cargando"}><Spinner /></Match>
  <Match when={estado() === "error"}><ErrorVista /></Match>
  <Match when={estado() === "listo"}><Datos /></Match>
</Switch>
