import { useMachine } from "@xstate/solid";
import { Show, For } from "solid-js";
import { maquinaBusqueda } from "./maquina";

export function Buscador() {
  const [snapshot, send] = useMachine(maquinaBusqueda);

  return (
    <>
      <Show when={snapshot.matches("inactivo")}>
        <button onClick={() => send({ type: "BUSCAR" })}>Buscar</button>
      </Show>
      <Show when={snapshot.matches("listo")}>
        <ul><For each={snapshot.context.resultados}>{(r) => <li>{r}</li>}</For></ul>
      </Show>
    </>
  );
}
