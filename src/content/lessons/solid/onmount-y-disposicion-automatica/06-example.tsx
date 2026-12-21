import { onMount, createSignal } from "solid-js";

function Medible() {
  let caja;
  const [alto, setAlto] = createSignal(0);

  onMount(() => {
    setAlto(caja.getBoundingClientRect().height); // el nodo ya esta pintado
  });

  return <div ref={caja}>alto medido: {alto()}px</div>;
}
