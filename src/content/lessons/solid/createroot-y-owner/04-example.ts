// store/sesion.ts
import { createRoot, createSignal, createMemo, createEffect } from "solid-js";

function construir() {
  return createRoot((dispose) => {
    const [usuario, setUsuario] = createSignal<string | null>(null);
    const conectado = createMemo(() => usuario() !== null);   // memo con dueño

    createEffect(() => {                                       // efecto con dueño
      localStorage.setItem("usuario", usuario() ?? "");
    });

    return {
      usuario,
      conectado,
      entrar: (nombre: string) => setUsuario(nombre),
      salir: () => setUsuario(null),
      dispose,
    };
  });
}

let instancia: ReturnType<typeof construir> | null = null;

export function usarSesion() {
  return (instancia ??= construir());                         // perezoso: una sola raiz
}
