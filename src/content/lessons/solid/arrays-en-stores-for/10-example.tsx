import { Index } from "solid-js";

// Index: la fila es la posición; el valor llega como accessor
<Index each={estado.items}>
  {(item, i) => <li>{item().texto}</li>}
</Index>
