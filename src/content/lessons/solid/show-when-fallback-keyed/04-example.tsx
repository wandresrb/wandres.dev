const [texto, setTexto] = createSignal("hola");

// el Editor se crea UNA vez cuando texto() pasa a no-vacio,
// y conserva su estado interno al pasar de "hola" a "adios"
<Show when={texto()}>
  <Editor />
</Show>
