import { onMount, onCleanup } from "solid-js";

function Mapa() {
  let el;                             // ref al contenedor
  onMount(() => {
    const mapa = crearMapa(el);       // el nodo ya existe en el DOM
    onCleanup(() => mapa.destruir()); // salida emparejada con la entrada
  });
  return <div ref={el} />;
}
