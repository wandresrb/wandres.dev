import { createStore, unwrap } from "solid-js/store";

const [state] = createStore({ usuario: { nombre: "Ada" }, tags: ["a", "b"] });

state.usuario;        // esto es un proxy, no un objeto plano
const crudo = unwrap(state); // el objeto subyacente, sin proxy
crudo.usuario.nombre; // lectura normal, SIN crear ninguna suscripción
