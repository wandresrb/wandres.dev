import { createStore } from "solid-js/store";

const [estado, setEstado] = createStore({ tamano: "sm" });
const p = mergeProps({ tamano: "md", color: "gris" }, estado);
// p.tamano sigue a setEstado; color cae al default porque estado no lo define
