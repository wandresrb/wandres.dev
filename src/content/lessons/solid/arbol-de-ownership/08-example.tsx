import { createContext, useContext } from "solid-js";

const Tema = createContext(() => "claro");

function Boton() {
  const tema = useContext(Tema); // sube por owners hasta el proveedor mas cercano
  return <button class={tema()}>ok</button>;
}
