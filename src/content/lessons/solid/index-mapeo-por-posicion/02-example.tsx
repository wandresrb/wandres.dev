import { Index, createSignal } from "solid-js";

function Marcadores() {
  const [puntos, setPuntos] = createSignal([10, 20, 30]);

  return (
    <ul>
      <Index each={puntos()}>
        {(punto, i) => <li>fila {i}: {punto()}</li>}
      </Index>
    </ul>
  );
}
