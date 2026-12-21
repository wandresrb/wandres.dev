<For each={pedidos()}>
  {(pedido) => (
    <li>
      {pedido.titulo}
      <Show when={pedido.urgente}>
        <span class="urgente">prioritario</span>
      </Show>
    </li>
  )}
</For>
