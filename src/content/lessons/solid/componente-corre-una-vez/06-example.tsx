function Panel(props) {
  const columnas = [];
  // legal en Solid: crear signals en un bucle, prohibido en React
  for (const clave of props.claves) {
    columnas.push([clave, createSignal(0)]);
  }

  return (
    <For each={columnas}>
      {([clave, [valor]]) => <span>{clave}: {valor()}</span>}
    </For>
  );
}
