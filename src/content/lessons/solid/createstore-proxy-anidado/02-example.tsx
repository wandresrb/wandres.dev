import { createStore } from "solid-js/store";

const [estado, setEstado] = createStore({
  usuario: { nombre: "Ada", edad: 36 },
  preferencias: { tema: "oscuro" },
});

estado.usuario.nombre; // "Ada" — atraviesa dos proxies hasta la hoja
