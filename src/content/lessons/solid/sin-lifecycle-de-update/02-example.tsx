import { createEffect } from "solid-js";

function Titulo(props: { nombre: string }) {
  createEffect(() => {
    document.title = `Hola, ${props.nombre}`;   // corre al montar y cuando props.nombre cambia
  });
  return <h1>{props.nombre}</h1>;
}
