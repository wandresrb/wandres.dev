import { For, Index } from "solid-js";

// For: se reordena y los items tienen identidad -> mueve nodos por referencia
<For each={tareas()}>{(tarea) => <Tarea dato={tarea} />}</For>

// Index: longitud estable, editas el valor en su sitio -> el input no se recrea
<Index each={campos()}>
  {(valor, i) => <input value={valor()} onInput={(e) => setCampo(i, e.currentTarget.value)} />}
</Index>
