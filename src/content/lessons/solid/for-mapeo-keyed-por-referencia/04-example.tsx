<For each={tareas()}>
  {(tarea, indice) => {
    // este cuerpo corre UNA vez por cada referencia nueva
    const [abierta, setAbierta] = createSignal(false);
    return (
      <li onClick={() => setAbierta(!abierta())}>
        {indice()}. {tarea.texto} {abierta() ? "▼" : "▶"}
      </li>
    );
  }}
</For>
