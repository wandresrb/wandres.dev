import { For } from "solid-js";

// keyed: cada fila sigue a su dato; reordenar mueve nodos, no los recrea
<tbody>
  <For each={filas()}>
    {(fila) => (
      <tr classList={{ danger: seleccionada() === fila.id }}>
        <td>{fila.id}</td>
        <td><a onClick={() => seleccionar(fila.id)}>{fila.etiqueta}</a></td>
      </tr>
    )}
  </For>
</tbody>
