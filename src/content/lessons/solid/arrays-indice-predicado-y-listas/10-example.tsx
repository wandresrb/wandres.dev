import { For } from "solid-js";

<For each={estado.tareas}>
  {(tarea, i) => (
    <li>
      <input
        type="checkbox"
        checked={tarea.hecha}
        onChange={() => setEstado("tareas", i(), "hecha", (h) => !h)}
      />
      {tarea.texto}
    </li>
  )}
</For>
