import { For, Index } from "solid-js";

// For: se identifica por REFERENCIA del elemento. Reordenar mueve nodos.
<For each={items()}>
  {(item, i) => <li>{i()}: {item.texto}</li>}
</For>

// Index: se identifica por POSICION. El elemento es un signal.
<Index each={items()}>
  {(item, i) => <li>{i}: {item().texto}</li>}
</Index>
