import { onMount } from "solid-js";

function Buscador() {
  let entrada!: HTMLInputElement;
  onMount(() => {
    entrada.focus();          // el nodo ya vive en la pagina
    entrada.select();
  });
  return <input ref={entrada} placeholder="buscar" />;
}
