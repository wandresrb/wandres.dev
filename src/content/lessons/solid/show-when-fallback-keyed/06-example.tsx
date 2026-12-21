const [rol, setRol] = createSignal("editor");

// al cambiar rol de "editor" a "revisor", ambos truthy,
// el input NO se vacia: Show conserva el subarbol
<Show when={rol()}>
  <input placeholder="tu nota" />
</Show>
