// elegir componente y cubrir el hueco a la vez
<Show when={cargado()} fallback={<Spinner />}>
  <Dynamic component={vistas[tipo()]} />
</Show>
