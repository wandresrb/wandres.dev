// children() para introspeccion: envolver cada opcion en un boton
function SegmentedControl(props: { children: JSX.Element }) {
  const opciones = children(() => props.children);
  const [activo, setActivo] = createSignal(0);
  return (
    <div class="segmented" role="group">
      <For each={opciones.toArray()}>
        {(op, i) => (
          <button aria-pressed={activo() === i()} onClick={() => setActivo(i())}>
            {op}
          </button>
        )}
      </For>
    </div>
  );
}
