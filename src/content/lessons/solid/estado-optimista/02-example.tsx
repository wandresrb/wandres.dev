import { For, Show } from "solid-js";
import { createAsync, useSubmissions } from "@solidjs/router";

function Notas() {
  const notas = createAsync(() => obtenerNotas(), { initialValue: [] });
  const creando = useSubmissions(crearNota);

  return (
    <ul>
      <For each={notas()}>
        {(n) => <li>{n.texto}</li>}
      </For>

      <For each={creando}>
        {(envio) => (
          <Show when={envio.pending}>
            <li class="fantasma">{String(envio.input[0].get("texto"))}</li>
          </Show>
        )}
      </For>
    </ul>
  );
}
