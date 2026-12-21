import { createStore, produce } from "solid-js/store";

const [estado, setEstado] = createStore({
  usuario: { nombre: "Ada", edad: 30 },
  etiquetas: ["a", "b"],
});

setEstado(
  produce((s) => {
    s.usuario.edad += 1;
    s.usuario.nombre = "Grace";
    s.etiquetas.push("c");
  })
);
