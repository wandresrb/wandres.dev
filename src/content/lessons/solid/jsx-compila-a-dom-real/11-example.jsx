// Show es un componente: recibe when como getter y reacciona solo
<Show when={sesion()} fallback={<Enlace />}>
  <Panel />
</Show>
