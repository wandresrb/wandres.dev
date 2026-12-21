import { setup, fromPromise, assign } from "xstate";

export const maquinaBusqueda = setup({
  types: {
    context: {} as { resultados: string[]; error: string | null },
    events: {} as { type: "BUSCAR" } | { type: "REINTENTAR" },
  },
  actors: {
    pedirResultados: fromPromise(async () => {
      const r = await fetch("/api/buscar");
      return (await r.json()) as string[];
    }),
  },
}).createMachine({
  id: "busqueda",
  initial: "inactivo",
  context: { resultados: [], error: null },
  states: {
    inactivo: { on: { BUSCAR: "cargando" } },
    cargando: {
      invoke: {
        src: "pedirResultados",
        onDone: { target: "listo", actions: assign({ resultados: ({ event }) => event.output }) },
        onError: { target: "fallo", actions: assign({ error: ({ event }) => String(event.error) }) },
      },
    },
    listo: { type: "final" },
    fallo: { on: { REINTENTAR: "cargando" } },
  },
});
