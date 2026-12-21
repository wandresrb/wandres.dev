import { createActor } from "xstate";
import { maquinaBusqueda } from "./maquina";

const actor = createActor(maquinaBusqueda);
actor.subscribe((snapshot) => console.log(snapshot.value));
actor.start();                 // imprime: inactivo
actor.send({ type: "BUSCAR" }); // imprime: cargando
// un test asertaria: expect(actor.getSnapshot().matches("cargando")).toBe(true)
