import { createStore } from "solid-js/store";

const [estado, setEstado] = createStore({
  usuario: { nombre: "Ada", edad: 30 },
  tema: "oscuro",
});

setEstado("tema", "claro");               // estado.tema = "claro"
setEstado("usuario", "nombre", "Grace");  // estado.usuario.nombre = "Grace"
