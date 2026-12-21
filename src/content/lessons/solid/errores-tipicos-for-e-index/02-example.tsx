const [nombres, setNombres] = createSignal(["ana", "luis"]);

// FRAGIL: al editar un nombre cambia la clave y el nodo se recrea
<For each={nombres()}>
  {(n) => <input value={n} />}
</For>

// CORRECTO para primitivos editables: Index ancla el nodo
<Index each={nombres()}>
  {(n) => <input value={n()} />}
</Index>
