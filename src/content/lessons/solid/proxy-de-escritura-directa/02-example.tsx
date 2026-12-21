import { createMutable } from "solid-js/store";

const state = createMutable({ contador: 0, nombre: "Ada" });

// leer: como cualquier propiedad
state.contador; // 0

// escribir: asignacion directa, sin setter
state.contador = 1;
state.nombre = "Grace";
