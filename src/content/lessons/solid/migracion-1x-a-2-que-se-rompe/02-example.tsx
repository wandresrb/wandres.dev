// Este componente es byte por byte idéntico en 1.x y en 2.0
function Contador() {
  const [n, setN] = createSignal(0);
  const doble = createMemo(() => n() * 2);
  return (
    <Show when={n() >= 0} fallback={<p>negativo</p>}>
      <button onClick={() => setN(n() + 1)}>{doble()}</button>
    </Show>
  );
}
