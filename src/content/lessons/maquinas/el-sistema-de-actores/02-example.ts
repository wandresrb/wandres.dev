import { createActor } from "xstate"

// La raiz define el sistema. Se le puede dar un systemId.
const app = createActor(maquinaApp, { systemId: "app" })
app.start()
