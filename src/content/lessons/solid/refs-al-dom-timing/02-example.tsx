import { onMount } from "solid-js";

function Editor() {
  let campo!: HTMLInputElement;      // ! promete a TS que se asignara antes de usarse
  onMount(() => campo.focus());       // aqui el nodo ya esta en el documento
  return <input ref={campo} placeholder="escribe" />;
}
