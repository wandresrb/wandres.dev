import type { Middleware } from "@reduxjs/toolkit";

// Tres capas curificadas: store (una vez), next (al ensamblar), action (cada vez).
export const logger: Middleware = (store) => (next) => (action) => {
  const tipo = (action as { type: string }).type;
  console.group(tipo);
  console.log("estado antes:", store.getState());
  const resultado = next(action); // cede la accion al siguiente eslabon
  console.log("estado despues:", store.getState());
  console.groupEnd();
  return resultado; // preserva el valor de retorno de la cadena
};
