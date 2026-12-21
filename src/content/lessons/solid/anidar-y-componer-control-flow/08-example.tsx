<Show when={pedidos().length} fallback={<Vacio />}>
  <ul>
    <For each={pedidos()}>
      {(pedido) => (
        <li>
          <Switch fallback={<span>estado desconocido</span>}>
            <Match when={pedido.estado === "enviado"}><Enviado /></Match>
            <Match when={pedido.estado === "pendiente"}><Pendiente /></Match>
          </Switch>
        </li>
      )}
    </For>
  </ul>
</Show>
