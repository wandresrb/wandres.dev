import { BarChart, LineChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from "echarts/components";
import * as echarts from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import type { Barra } from "@lib/study/escenas/cpp-celdas";
import type { SerieMedida } from "@lib/study/escenas/cpp-contenedores";

echarts.use([
  BarChart,
  LineChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
]);

const TOKENS = [
  "--gold",
  "--foreground",
  "--background",
  "--muted-foreground",
  "--border",
  "--destructive",
];

function resolver(raiz: HTMLElement) {
  const estilo = (token: string) => {
    const sonda = document.createElement("span");
    sonda.style.color = `var(${token})`;
    raiz.append(sonda);
    const lienzo = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!;
    lienzo.fillStyle = getComputedStyle(sonda).color;
    lienzo.fillRect(0, 0, 1, 1);
    const [r, g, b] = lienzo.getImageData(0, 0, 1, 1).data;
    sonda.remove();
    return `rgb(${r}, ${g}, ${b})`;
  };
  const tintas = new Map(TOKENS.map((t) => [t, estilo(t)]));
  return (token: string) => tintas.get(token)!;
}

const TRAZO = [
  { token: "--gold", type: "solid", symbol: "circle" },
  { token: "--foreground", type: "dashed", symbol: "rect" },
  { token: "--destructive", type: "dotted", symbol: "triangle" },
  { token: "--muted-foreground", type: "solid", symbol: "diamond" },
] as const;

export interface VistaCosto {
  etiquetas: readonly string[];
  series: readonly SerieMedida[];
  visibles: readonly string[];
  unidad?: string;
  lineal?: boolean;
}

const redondo = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 2 });

export function crearGraficaCpp(raiz: HTMLElement) {
  const grafica = echarts.init(raiz, undefined, { renderer: "canvas" });
  let tinta = resolver(raiz);
  let ultima: VistaCosto | undefined;

  const opcion = (v: VistaCosto, anima: boolean) => {
    const todos = v.series.flatMap((s) => s.valores);
    return {
      animation: anima,
      animationDuration: 400,
      grid: { left: 44, right: 12, top: 40, bottom: 28 },
      legend: {
        top: 0,
        left: 0,
        icon: "roundRect",
        itemHeight: 3,
        itemWidth: 14,
        textStyle: { color: tinta("--muted-foreground"), fontSize: 12 },
      },
      xAxis: {
        type: "category" as const,
        data: [...v.etiquetas],
        axisTick: { show: false },
        axisLine: { lineStyle: { color: tinta("--border") } },
        axisLabel: { color: tinta("--muted-foreground") },
      },
      yAxis: {
        type: v.lineal ? ("value" as const) : ("log" as const),
        min: v.lineal ? 0 : Math.min(...todos) / 2,
        max: v.lineal ? Math.max(...todos) * 1.2 : Math.max(...todos) * 2,
        axisLabel: {
          color: tinta("--muted-foreground"),
          formatter: (x: number) => redondo(x),
        },
        splitLine: { lineStyle: { color: tinta("--border") } },
      },
      tooltip: {
        trigger: "axis" as const,
        confine: true,
        backgroundColor: tinta("--foreground"),
        borderWidth: 0,
        textStyle: { color: tinta("--background"), fontSize: 13 },
        valueFormatter: (x: unknown) =>
          `${redondo(Number(x))} ${v.unidad ?? "ns"}`,
      },
      series: v.series
        .map((s, k) => ({ s, t: TRAZO[k % TRAZO.length]! }))
        .filter(({ s }) => v.visibles.includes(s.id))
        .map(({ s, t }) => ({
          type: "line" as const,
          name: s.nombre,
          data: [...s.valores],
          symbol: t.symbol,
          symbolSize: 8,
          lineStyle: { width: 2, type: t.type, color: tinta(t.token) },
          itemStyle: { color: tinta(t.token) },
        })),
    };
  };

  return {
    pintar(v: VistaCosto, anima: boolean) {
      ultima = v;
      grafica.setOption(opcion(v, anima), { replaceMerge: ["series"] });
    },
    retintar() {
      tinta = resolver(raiz);
      if (ultima) grafica.setOption(opcion(ultima, false));
    },
    medir: () => grafica.resize(),
    cerrar: () => grafica.dispose(),
  };
}

export interface VistaBarras {
  lista: readonly Barra[];
  todas: readonly Barra[];
}

export function crearGraficaBarras(raiz: HTMLElement) {
  const grafica = echarts.init(raiz, undefined, { renderer: "canvas" });
  let tinta = resolver(raiz);
  let ultima: VistaBarras | undefined;

  const opcion = (v: VistaBarras, anima: boolean) => ({
    animation: anima,
    animationDuration: 400,
    grid: { left: 4, right: 4, top: 24, bottom: 4, containLabel: true },
    xAxis: {
      type: "category" as const,
      data: v.todas.map((b) => b.nombre),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: tinta("--border") } },
      axisLabel: {
        color: tinta("--muted-foreground"),
        fontSize: 12,
        interval: 0,
        width: Math.floor(raiz.clientWidth / v.todas.length) - 8,
        overflow: "break" as const,
      },
    },
    yAxis: {
      type: "value" as const,
      show: false,
      min: 0,
      max: Math.max(...v.todas.map((b) => b.valor)),
    },
    series: [
      {
        type: "bar" as const,
        barMaxWidth: 56,
        barMinHeight: 2,
        itemStyle: { color: tinta("--gold"), borderRadius: [6, 6, 0, 0] },
        label: {
          show: true,
          position: "top" as const,
          color: tinta("--foreground"),
          fontSize: 13,
          formatter: ({ name }: { name: string }) =>
            v.lista.find((b) => b.nombre === name)?.texto ?? "",
        },
        data: v.todas.map(
          (b) => v.lista.find((x) => x.nombre === b.nombre)?.valor ?? "-",
        ),
      },
    ],
  });

  return {
    pintar(v: VistaBarras, anima: boolean) {
      ultima = v;
      grafica.setOption(opcion(v, anima));
    },
    retintar() {
      tinta = resolver(raiz);
      if (ultima) grafica.setOption(opcion(ultima, false));
    },
    medir() {
      grafica.resize();
      if (ultima) grafica.setOption(opcion(ultima, false));
    },
    cerrar: () => grafica.dispose(),
  };
}
