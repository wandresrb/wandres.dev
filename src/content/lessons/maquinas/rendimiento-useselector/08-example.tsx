import { createActorContext } from "@xstate/react";
import { maquina } from "./maquina";

export const AppMaquina = createActorContext(maquina);

// En la raiz: arranca un unico actor para todo el subarbol
// <AppMaquina.Provider>...</AppMaquina.Provider>

export function Badge() {
  // Cada consumidor selecciona su porcion y re-renderiza de forma independiente
  const pendientes = AppMaquina.useSelector((s) => s.context.pendientes);
  return <b>{pendientes}</b>;
}
