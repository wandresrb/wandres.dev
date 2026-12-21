import { createStore, produce, reconcile } from "solid-js/store";

const [estado, setEstado] = createStore({
  usuario: { nombre: "Ada", rol: "admin" },
  items: [] as Item[],
});

setEstado("usuario", "nombre", "Grace"); // notifica solo a los lectores de nombre
setEstado("items", (arr) => [...arr, nuevo]); // rama items, sin tocar usuario
setEstado(produce((s) => { s.usuario.rol = "editor"; })); // estilo mutable, rastreado
setEstado("items", reconcile(desdeServidor)); // fusiona conservando identidad
