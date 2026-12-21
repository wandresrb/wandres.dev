import { useMachine } from "@xstate/react";
import { maquinaBusqueda } from "./maquina";

export function Buscador() {
  const [state, send] = useMachine(maquinaBusqueda);

  if (state.matches("inactivo")) return <button onClick={() => send({ type: "BUSCAR" })}>Buscar</button>;
  if (state.matches("cargando")) return <Spinner />;
  if (state.matches("fallo")) return <ErrorBox onRetry={() => send({ type: "REINTENTAR" })} />;
  return <Resultados items={state.context.resultados} />;
}
