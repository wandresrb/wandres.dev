import { createAsync, useAction, useSubmissions } from "@solidjs/router";
import { For, Show, createSignal } from "solid-js";

function ListaTodos() {
  const todos = createAsync(() => getTodos());
  const agregar = useAction(addTodo);
  const enviando = useSubmissions(addTodo);
  const [texto, setTexto] = createSignal("");

  return (
    <>
      <button onClick={() => agregar(texto())}>Anadir</button>
      <ul>
        <For each={todos()}>{(t) => <li>{t.texto}</li>}</For>
        <For each={[...enviando].filter((s) => s.pending)}>
          {(s) => <li class="fantasma">{s.input[0]}</li>}
        </For>
      </ul>
    </>
  );
}
