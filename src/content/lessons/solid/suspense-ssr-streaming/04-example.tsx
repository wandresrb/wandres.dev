import { createResource } from "solid-js";

// deferStream fuerza al stream a esperar este recurso antes de mandar el shell.
const [critico] = createResource(cargarCritico, { deferStream: true });
