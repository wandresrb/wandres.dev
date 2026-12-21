import { onMount, onCleanup } from "solid-js";

function Panel() {
  let caja!: HTMLDivElement;
  onMount(() => {
    const ro = new ResizeObserver(([entrada]) => medir(entrada.contentRect));
    ro.observe(caja);
    onCleanup(() => ro.disconnect());   // limpieza atada al ciclo de vida
  });
  return <div ref={caja} />;
}
