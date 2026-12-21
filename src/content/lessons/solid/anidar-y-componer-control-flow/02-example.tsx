<Switch fallback={<NoAutorizado />}>
  <Match when={sesion()}>
    <Show when={sesion()!.esAdmin} fallback={<PanelUsuario />}>
      <PanelAdmin />
    </Show>
  </Match>
</Switch>
