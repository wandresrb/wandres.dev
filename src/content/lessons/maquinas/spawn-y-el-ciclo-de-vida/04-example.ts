import { setup, spawnChild, stopChild, fromCallback } from "xstate"

const maquina = setup({
  actors: {
    reloj: fromCallback(({ sendBack }) => {
      const t = setInterval(() => sendBack({ type: "TIC" }), 1000)
      return () => clearInterval(t)
    }),
  },
}).createMachine({
  // Crear y olvidar: sin referencia en el context, solo un id.
  entry: spawnChild("reloj", { id: "reloj1" }),
  on: {
    PARAR: { actions: stopChild("reloj1") },   // lo detienes por su id
  },
})
