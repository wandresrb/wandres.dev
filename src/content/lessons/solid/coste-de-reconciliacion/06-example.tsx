<For each={ordenadas()}>
  {(fila) => (
    <li>
      <input placeholder="nota" />   {/* conserva foco y texto al reordenar */}
      <video src={fila.clip} />       {/* sigue reproduciendo al moverse */}
    </li>
  )}
</For>
