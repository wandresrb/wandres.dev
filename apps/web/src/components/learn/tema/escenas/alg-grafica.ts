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

export interface SerieMedida {
  nombre: string;
  valores: readonly (number | null)[];
  tono?: "heroe" | "base" | "referencia";
}

export interface Medida {
  forma: "linea" | "barras";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieMedida[];
  log?: boolean;
  hasta?: number;
  compacto?: boolean;
}

const VOLADOS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

function corto(v: number, log: boolean | undefined) {
  if (Math.abs(v) < 10000) return String(Number(v.toPrecision(3)));
  const e = Math.round(Math.log10(v));
  if (log && 10 ** e === v)
    return `10${[...String(e)].map((d) => VOLADOS[Number(d)]).join("")}`;
  return v >= 1e6 ? `${v / 1e6} M` : `${v / 1000} mil`;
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

export function crearGraficaMedida(raiz: HTMLElement) {
  const grafica = echarts.init(raiz, undefined, { renderer: "canvas" });
  let tinta = resolver(raiz);
  let ultima: Medida | undefined;

  const color = (s: SerieMedida) =>
    s.tono === "heroe"
      ? tinta("--gold")
      : s.tono === "referencia"
        ? tinta("--muted-foreground")
        : tinta("--foreground", 0.7);

  const opcion = (m: Medida, anima: boolean) => ({
    animation: anima,
    animationDuration: 500,
    animationDurationUpdate: 300,
    grid: { left: 52, right: 14, top: 36, bottom: 44 },
    legend: {
      show: m.series.length > 1,
      top: 0,
      right: 0,
      icon: "roundRect",
      itemHeight: 3,
      itemWidth: 14,
      textStyle: { color: tinta("--muted-foreground"), fontSize: 12 },
    },
    xAxis: {
      type: "category" as const,
      data: [...m.marcas],
      name: m.ejeX,
      nameLocation: "middle" as const,
      nameGap: 28,
      nameTextStyle: { color: tinta("--muted-foreground") },
      axisTick: { show: false },
      axisLine: { lineStyle: { color: tinta("--border") } },
      axisLabel: { color: tinta("--muted-foreground"), hideOverlap: true },
    },
    yAxis: {
      type: m.log ? ("log" as const) : ("value" as const),
      name: m.ejeY,
      ...(m.compacto ? { nameGap: 4 } : {}),
      nameTextStyle: {
        color: tinta("--muted-foreground"),
        align: "left" as const,
      },
      splitNumber: 4,
      axisLabel: {
        color: tinta("--muted-foreground"),
        ...(m.compacto ? { formatter: (v: number) => corto(v, m.log) } : {}),
      },
      splitLine: { lineStyle: { color: tinta("--border", 0.5) } },
    },
    tooltip: {
      trigger: "axis" as const,
      confine: true,
      backgroundColor: tinta("--foreground"),
      borderWidth: 0,
      padding: [6, 10],
      textStyle: { color: tinta("--background"), fontSize: 13 },
    },
    series: m.series.map((s) => ({
      type: m.forma === "barras" ? ("bar" as const) : ("line" as const),
      name: s.nombre,
      symbol: m.hasta === undefined ? "none" : "circle",
      symbolSize: 7,
      lineStyle: {
        width: 2,
        color: color(s),
        ...(s.tono === "referencia" ? { type: "dashed" as const } : {}),
      },
      itemStyle: { color: color(s), borderRadius: 3 },
      data: s.valores.map((v, i) =>
        m.hasta !== undefined && i >= m.hasta ? null : v,
      ),
    })),
  });

  return {
    pintar(m: Medida, nueva: boolean, anima: boolean) {
      ultima = m;
      grafica.setOption(
        opcion(m, nueva && anima),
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
