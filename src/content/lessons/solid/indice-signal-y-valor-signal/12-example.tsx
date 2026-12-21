<For each={filas()}>
  {(fila, i) => {
    const etiqueta = createMemo(() => `${i() + 1} de ${total()}`);
    return <li>{etiqueta()}</li>;
  }}
</For>
