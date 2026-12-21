import { onMount } from "solid-js";

function Editor() {
  let campo!: HTMLInputElement;         // ! = definite assignment: TS confia en que se asignara
  onMount(() => campo.focus());          // aqui el nodo ya esta en el DOM
  return <input ref={campo} placeholder="escribe" />;
}
