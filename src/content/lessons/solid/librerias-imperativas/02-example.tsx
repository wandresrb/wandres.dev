import { onMount, onCleanup } from "solid-js";
import { Chart } from "chart.js/auto";

function Grafico(props: { datos: number[]; leyenda: boolean }) {
  let lienzo!: HTMLCanvasElement;
  let grafico: Chart | undefined;

  onMount(() => {
    grafico = new Chart(lienzo, {
      type: "line",
      data: { labels: [], datasets: [{ data: props.datos }] },
      options: { plugins: { legend: { display: props.leyenda } } },
    });
    onCleanup(() => grafico?.destroy());   // libera canvas, listeners y animaciones
  });

  return <canvas ref={lienzo} />;
}
