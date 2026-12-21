import { Switch, Match } from "solid-js";

<Switch fallback={<p>estado desconocido</p>}>
  <Match when={estado() === "cargando"}><Spinner /></Match>
  <Match when={estado() === "error"}><ErrorVista error={err()} /></Match>
  <Match when={estado() === "listo"}><Datos datos={datos()} /></Match>
</Switch>
