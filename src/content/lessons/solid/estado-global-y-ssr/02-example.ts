// store/sesion.ts  —  PELIGROSO EN EL SERVIDOR
import { createSignal } from "solid-js";

const [usuario, setUsuario] = createSignal<string | null>(null);

export { usuario };
export const entrar = (nombre: string) => setUsuario(nombre);
