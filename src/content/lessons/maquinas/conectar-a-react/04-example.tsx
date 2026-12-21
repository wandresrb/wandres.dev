import { useMachine } from "@xstate/react";
import { maquinaBusqueda } from "./maquina";

export function Buscador() {
  const [state, send, actorRef] = useMachine(maquinaBusqueda);

  return (
    <section>
      <p>Estado actual: {String(state.value)}</p>
      <button onClick={() => send({ type: "BUSCAR" })}>Buscar</button>
      {state.matches("listo") && (
        <ul>{state.context.resultados.map((r) => <li key={r}>{r}</li>)}</ul>
      )}
    </section>
  );
}
