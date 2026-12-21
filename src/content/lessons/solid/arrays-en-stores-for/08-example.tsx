import { For } from "solid-js";

<For each={estado.items}>
  {(item) => (
    <li classList={{ hecha: item.hecha }}>{item.texto}</li>
  )}
</For>
