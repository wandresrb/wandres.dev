<Show when={!usuario.error} fallback={<p>No se pudo cargar</p>}>
  <h1>{usuario()?.nombre}</h1>
</Show>
