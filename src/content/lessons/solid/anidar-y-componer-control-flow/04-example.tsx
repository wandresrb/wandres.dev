import { For, Show } from "solid-js";

<Show when={pedidos().length} fallback={<p>Sin pedidos todavia</p>}>
  <ul>
    <For each={pedidos()}>
      {(pedido) => <li>{pedido.titulo}</li>}
    </For>
  </ul>
</Show>
