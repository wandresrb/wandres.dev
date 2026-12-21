import { createSignal, useTransition } from "solid-js";
import { createAsync } from "@solidjs/router";

const [consulta, setConsulta] = createSignal("");
const [pendiente, iniciar] = useTransition();
const resultados = createAsync(() => buscar(consulta()));

function alBuscar(texto: string) {
  // la transicion conserva la lista vieja visible mientras llega la nueva
  iniciar(() => setConsulta(texto));
}

return (
  <div classList={{ atenuado: pendiente() }}>
    <Suspense fallback={<Spinner />}>
      <For each={resultados()}>{(fila) => <Fila dato={fila} />}</For>
    </Suspense>
  </div>
);
