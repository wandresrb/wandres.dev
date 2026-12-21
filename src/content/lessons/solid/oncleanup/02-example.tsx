import { createEffect, onCleanup } from "solid-js";

createEffect(() => {
  const id = setInterval(() => tick(), 1000);
  onCleanup(() => clearInterval(id));   // se agenda en el owner del efecto
});
