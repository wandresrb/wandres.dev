import { BarChart, LineChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from "echarts/components";
import * as echarts from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  BarChart,
  LineChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
]);

export interface Serie {
  nombre: string;
  valores: readonly number[];
}

export interface Vista {
  forma: "barras" | "linea";
  serie: Serie;
  referencia?: Serie | undefined;
  resaltados?: ReadonlySet<number> | undefined;
  hasta: number;
}

const TOKENS = [
  "--gold",
  "--foreground",
  "--background",
  "--muted-foreground",
  "--border",
];

function resolver(raiz: HTMLElement) {
  const sonda = document.createElement("span");
  raiz.append(sonda);
  const lienzo = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  })!;
  const tintas = new Map<string, string>();
  for (const token of TOKENS) {
    sonda.style.color = `var(${token})`;
    lienzo.clearRect(0, 0, 1, 1);
    lienzo.fillStyle = getComputedStyle(sonda).color;
    lienzo.fillRect(0, 0, 1, 1);
    const [r, g, b] = lienzo.getImageData(0, 0, 1, 1).data;
    tintas.set(token, `rgb(${r}, ${g}, ${b})`);
  }
  sonda.remove();
  return (token: string, alfa = 1) =>
    tintas.get(token)!.replace(")", `, ${alfa})`).replace("rgb(", "rgba(");
}

const redondo = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 1 });

export function crearGrafica(
  raiz: HTMLElement,
  elegir: (hasta: number) => void,
) {
  const grafica = echarts.init(raiz, undefined, { renderer: "canvas" });
  let tinta = resolver(raiz);
  let ultima: Vista | undefined;

  const opcion = (v: Vista, anima: boolean) => {
    const total = v.serie.valores.length;
    const ejeX = Array.from({ length: total }, (_, i) => i + 1);
    const series =
      v.forma === "barras"
        ? [
            {
              type: "bar" as const,
              name: v.serie.nombre,
              barCategoryGap: "18%",
              data: v.serie.valores.map((value, i) => ({
                value,
                itemStyle: {
                  borderRadius: [3, 3, 0, 0],
                  color:
                    i >= v.hasta
                      ? tinta("--foreground", 0.08)
                      : v.resaltados?.has(i)
                        ? tinta("--gold")
                        : tinta("--foreground", 0.55),
                },
              })),
            },
          ]
        : [
            ...(v.referencia
              ? [
                  {
                    type: "line" as const,
                    name: v.referencia.nombre,
                    data: [...v.referencia.valores],
                    symbol: "none",
                    lineStyle: {
                      width: 2,
                      type: "dashed" as const,
                      color: tinta("--muted-foreground"),
                    },
                    itemStyle: { color: tinta("--muted-foreground") },
                  },
                ]
              : []),
            {
              type: "line" as const,
              name: `${v.serie.nombre} (lo que falta)`,
              data: [...v.serie.valores],
              symbol: "none",
              lineStyle: { width: 2, color: tinta("--foreground", 0.1) },
              itemStyle: { color: tinta("--foreground", 0.1) },
              tooltip: { show: false },
            },
            {
              type: "line" as const,
              name: v.serie.nombre,
              showSymbol: true,
              symbol: "none",
              lineStyle: { width: 2, color: tinta("--gold") },
              itemStyle: { color: tinta("--gold") },
              data: v.serie.valores.map((value, i) =>
                i >= v.hasta
                  ? null
                  : i === v.hasta - 1
                    ? { value, symbol: "circle", symbolSize: 9 }
                    : value,
              ),
            },
          ];
    return {
      animation: anima,
      animationDuration: 500,
      animationDurationUpdate: 500,
      animationEasingUpdate: "cubicInOut" as const,
      grid: { left: 40, right: 12, top: v.referencia ? 34 : 14, bottom: 28 },
      legend: {
        show: Boolean(v.referencia) && v.forma === "linea",
        top: 0,
        right: 0,
        icon: "roundRect",
        itemHeight: 3,
        itemWidth: 14,
        data: [v.serie.nombre, v.referencia?.nombre ?? ""],
        textStyle: { color: tinta("--muted-foreground"), fontSize: 12 },
      },
      xAxis: {
        type: "category" as const,
        data: ejeX,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: tinta("--border") } },
        axisLabel: {
          color: tinta("--muted-foreground"),
          interval: (i: number) => (i + 1) % 25 === 0 || i === 0,
        },
      },
      yAxis: {
        type: "value" as const,
        splitNumber: 4,
        axisLabel: { color: tinta("--muted-foreground") },
        splitLine: { lineStyle: { color: tinta("--border", 0.5) } },
      },
      tooltip: {
        trigger: "axis" as const,
        confine: true,
        backgroundColor: tinta("--foreground"),
        borderWidth: 0,
        padding: [6, 10],
        textStyle: { color: tinta("--background"), fontSize: 13 },
        axisPointer: {
          type: "line" as const,
          lineStyle: { color: tinta("--muted-foreground", 0.5) },
        },
        formatter: (filas: unknown) => {
          const lista = filas as {
            dataIndex: number;
            seriesName: string;
            value: number | null;
          }[];
          const i = lista[0]?.dataIndex ?? 0;
          const texto = lista
            .filter((f) => f.value !== null && f.value !== undefined)
            .map((f) => `${f.seriesName}: ${redondo(f.value!)}`)
            .join("<br>");
          return `Clave ${i + 1}<br>${texto || "Aún no ha llegado"}`;
        },
      },
      series,
    };
  };

  grafica.getZr().on("click", (e) => {
    const punto = grafica.convertFromPixel({ gridIndex: 0 }, [
      e.offsetX,
      e.offsetY,
    ]);
    const total = ultima?.serie.valores.length ?? 0;
    const i = Array.isArray(punto) ? Math.round(punto[0]!) : -1;
    if (i >= 0 && i < total) elegir(i + 1);
  });

  return {
    pintar(v: Vista, nueva: boolean, anima: boolean) {
      ultima = v;
      if (nueva) grafica.dispatchAction({ type: "hideTip" });
      grafica.setOption(
        opcion(v, nueva && anima),
        nueva ? { replaceMerge: ["series"] } : { lazyUpdate: true },
      );
    },
    retintar() {
      tinta = resolver(raiz);
      if (ultima) grafica.setOption(opcion(ultima, false));
    },
    medir: () => grafica.resize(),
    cerrar: () => grafica.dispose(),
  };
}
