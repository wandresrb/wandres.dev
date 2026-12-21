import { onMount, onCleanup, createEffect } from "solid-js";
import { Chart } from "chart.js/auto";

function Grafico(props: { datos: number[]; leyenda: boolean }) {
  let lienzo!: HTMLCanvasElement;
  let grafico: Chart | undefined;

  onMount(() => {
    grafico = new Chart(lienzo, {
      type: "line",
      data: { labels: [], datasets: [{ data: [] }] },
      options: { plugins: { legend: { display: props.leyenda } } },
    });

    createEffect(() => {
      grafico!.data.datasets[0].data = props.datos;   // se re-ejecuta al cambiar datos
      grafico!.update();
    });

    createEffect(() => {
      grafico!.options.plugins!.legend!.display = props.leyenda; // solo la leyenda
      grafico!.update();
    });

    onCleanup(() => grafico?.destroy());
  });

  return <canvas ref={lienzo} />;
}
