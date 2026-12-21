import { createStore } from "solid-js/store";

const [estado, setEstado] = createStore({ usuario: { nombre: "Ada" } });

// MAL: captura el string ahora, se congela
const nombre = estado.usuario.nombre;

// BIEN: lee en el punto de uso, dentro del JSX o de un efecto
<h1>{estado.usuario.nombre}</h1>
