function Campo() {
  let entrada;                       // variable local, sin useRef

  onMount(() => entrada.focus());    // ya apunta al nodo real

  return <input ref={entrada} type="text" />;
}
