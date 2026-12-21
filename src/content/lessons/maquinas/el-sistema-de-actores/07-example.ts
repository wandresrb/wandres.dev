import { setup, createActor, spawnChild } from "xstate"

const app = setup({
  actors: { auth, carrito },
}).createMachine({
  entry: [
    spawnChild("auth", { systemId: "auth" }),        // descubrible por todos
    spawnChild("carrito", { id: "carrito" }),
  ],
})

createActor(app, { systemId: "app" }).start()         // aqui nace el sistema
