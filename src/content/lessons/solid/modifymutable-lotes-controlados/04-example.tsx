import { modifyMutable, produce } from "solid-js/store";

// Una sola propagacion: nadie ve el estado intermedio
modifyMutable(state, produce((s) => {
  s.nombre = "Grace";
  s.apellido = "Hopper";
  s.edad = 85;
}));
