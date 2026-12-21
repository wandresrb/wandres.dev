// SesionProvider.tsx  —  una instancia por peticion
import { createSignal, useContext, createContext, type JSX } from "solid-js";

const SesionCtx = createContext<ReturnType<typeof crearSesion>>();

function crearSesion() {
  const [usuario, setUsuario] = createSignal<string | null>(null);
  return {
    get usuario() { return usuario(); },
    entrar: (n: string) => setUsuario(n),
    salir: () => setUsuario(null),
  };
}

export function SesionProvider(props: { children: JSX.Element }) {
  const sesion = crearSesion();                 // se ejecuta por peticion en SSR
  return <SesionCtx.Provider value={sesion}>{props.children}</SesionCtx.Provider>;
}

export const usarSesion = () => useContext(SesionCtx)!;
