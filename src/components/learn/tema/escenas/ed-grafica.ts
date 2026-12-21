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
  foco?: boolean;
}

export interface Medida {
  forma: "barras" | "linea";
  eje: readonly (string | number)[];
  ejeNombre: string;
  series: readonly SerieMedida[];
  hasta?: number;
}

const COLORES = [
  "--gold",
  "--foreground",
  "--background",
  "--muted-foreground",
  "--border",
];

const TRAZOS = ["solid", "dashed", "dotted", [8, 3, 2, 3], [2, 6]] as const;

function tintas(raiz: HTMLElement) {
  const sonda = document.createElement("span");
  raiz.append(sonda);
  const lienzo = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  })!;
  const color = new Map<string, readonly [number, number, number]>();
  for (const token of COLORES) {
    sonda.style.color = `var(${token})`;
    lienzo.clearRect(0, 0, 1, 1);
    lienzo.fillStyle = getComputedStyle(sonda).color;
    lienzo.fillRect(0, 0, 1, 1);
    const [r, g, b] = lienzo.getImageData(0, 0, 1, 1).data;
    color.set(token, [r!, g!, b!]);
  }
  sonda.remove();
  return (token: string, alfa = 1) =>
    `rgba(${color.get(token)!.join(", ")}, ${alfa})`;
}

const numero = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 2 });

export function crearMedida(raiz: HTMLElement) {
  const grafica = echarts.init(raiz, undefined, { renderer: "canvas" });
  let tinta = tintas(raiz);
  let ultima: Medida | undefined;

  const opcion = (m: Medida) => {
    const hasta = m.hasta ?? m.eje.length;
    const conLeyenda = m.series.length > 1;
    const tono = (s: SerieMedida, k: number) =>
      s.foco
        ? tinta("--gold")
        : tinta(k === 0 ? "--foreground" : "--muted-foreground", 0.75);
    return {
      animationDuration: 400,
      animationDurationUpdate: 400,
      grid: { left: 48, right: 14, top: conLeyenda ? 34 : 14, bottom: 44 },
      legend: {
        show: conLeyenda,
        top: 0,
        right: 0,
        icon: "roundRect",
        itemHeight: 3,
        itemWidth: 14,
        textStyle: { color: tinta("--muted-foreground"), fontSize: 12 },
      },
      xAxis: {
        type: "category" as const,
        data: [...m.eje],
        name: m.ejeNombre,
        nameLocation: "middle" as const,
        nameGap: 28,
        nameTextStyle: { color: tinta("--muted-foreground") },
        axisTick: { show: false },
        axisLine: { lineStyle: { color: tinta("--border") } },
        axisLabel: { color: tinta("--muted-foreground"), hideOverlap: true },
      },
      yAxis: {
        type: "value" as const,
        splitNumber: 4,
        axisLabel: { color: tinta("--muted-foreground"), formatter: numero },
        splitLine: { lineStyle: { color: tinta("--border", 0.5) } },
      },
      tooltip: {
        trigger: "axis" as const,
        confine: true,
        valueFormatter: (v: unknown) =>
          typeof v === "number" ? numero(v) : "—",
        backgroundColor: tinta("--foreground"),
        borderWidth: 0,
        padding: [6, 10],
        textStyle: { color: tinta("--background"), fontSize: 13 },
      },
      series: m.series.map((s, k) => ({
        type: m.forma === "barras" ? ("bar" as const) : ("line" as const),
        name: s.nombre,
        symbol: "none",
        showSymbol: true,
        lineStyle: {
          width: 2,
          color: tono(s, k),
          type: s.foco ? ("solid" as const) : TRAZOS[k % TRAZOS.length]!,
        },
        itemStyle: { color: tono(s, k) },
        data: s.valores.map((v, i) =>
          i >= hasta
            ? null
            : i === hasta - 1 && v !== null
              ? { value: v, symbol: "circle", symbolSize: 9 }
              : v,
        ),
      })),
    };
  };

  const pintar = (m: Medida) => {
    ultima = m;
    grafica.setOption(opcion(m), { replaceMerge: ["series"] });
  };

  const tema = new MutationObserver(() => {
    tinta = tintas(raiz);
    if (ultima) pintar(ultima);
  });
  tema.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"],
  });
  const tamano = new ResizeObserver(() => grafica.resize());
  tamano.observe(raiz);

  return {
    pintar,
    destruir() {
      tema.disconnect();
      tamano.disconnect();
      grafica.dispose();
    },
  };
}
