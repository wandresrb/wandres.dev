import { createActor, createMachine, fromPromise } from "xstate"

// Una maquina es una FORMA de logica de actor: un plano, no un actor vivo.
const semaforo = createMachine({
  id: "semaforo",
  initial: "verde",
  states: {
    verde: { on: { CAMBIAR: "amarillo" } },
    amarillo: { on: { CAMBIAR: "rojo" } },
    rojo: { on: { CAMBIAR: "verde" } },
  },
})

// Una promesa tambien es logica de actor: otro plano, misma categoria.
const cargarUsuario = fromPromise(async ({ input }) => {
  const res = await fetch(`/api/usuario/${input.id}`)
  return res.json()
})
