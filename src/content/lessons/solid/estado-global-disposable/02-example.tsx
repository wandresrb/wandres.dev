// store/sesion.ts
import { createRoot, createSignal, getOwner, type Owner } from "solid-js";

type Sesion = {
  usuario: () => string | null;
  entrar: (nombre: string) => void;
  salir: () => void;
  owner: Owner | null;
  dispose: () => void;
};

let instancia: Sesion | null = null;

export function usarSesion(): Sesion {
  if (instancia) return instancia;

  instancia = createRoot((dispose) => {
    const [usuario, setUsuario] = createSignal<string | null>(null);
    return {
      usuario,
      entrar: (nombre) => setUsuario(nombre),
      salir: () => setUsuario(null),
      owner: getOwner(), // capturamos la raiz para colgarle efectos luego
      dispose,
    };
  });

  return instancia;
}
