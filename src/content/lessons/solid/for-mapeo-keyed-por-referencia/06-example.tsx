<For each={tareas()} fallback={<p>No hay tareas todavía.</p>}>
  {(tarea) => <li>{tarea.texto}</li>}
</For>
