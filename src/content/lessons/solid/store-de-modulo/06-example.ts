// store/sesion.ts
import { createStore } from "solid-js/store";

type Estado = { usuario: string | null; tema: "claro" | "oscuro" };

const [estado, setEstado] = createStore<Estado>({ usuario: null, tema: "claro" });

export const sesion = estado;                        // proxy de lectura, mutar es imposible desde fuera
export const entrar = (nombre: string) => setEstado("usuario", nombre);
export const alternarTema = () =>
  setEstado("tema", (t) => (t === "claro" ? "oscuro" : "claro"));
