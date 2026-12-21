import { useSearchParams } from "@solidjs/router";
import { createMemo, For } from "solid-js";

function Lista(props) {
  const [params] = useSearchParams();
  const ordenados = createMemo(() =>
    ordenar(props.items, params.orden ?? "nombre"),
  );
  return <For each={ordenados()}>{(x) => <Fila dato={x} />}</For>;
}
