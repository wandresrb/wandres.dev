import { For, createSignal } from "solid-js";

type Tarea = { id: number; texto: string };

function Lista() {
  const [tareas, setTareas] = createSignal<Tarea[]>([
    { id: 1, texto: "leer" },
    { id: 2, texto: "escribir" },
  ]);

  return (
    <ul>
      <For each={tareas()}>
        {(tarea) => <li>{tarea.texto}</li>}
      </For>
    </ul>
  );
}
