/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  cifra,
  medirCruce,
  medirEntradas,
  medirMemoria,
  pasosCruce,
  pasosEntradas,
  pasosMemoria,
  type FilaCruce,
  type FilaEntrada,
  type PasoMedida,
  type PasoMemoria,
} from "@lib/study/escenas/merge-sort";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "pico" | "entradas" | "cruce";

type Paso = PasoMemoria | PasoMedida<FilaEntrada> | PasoMedida<FilaCruce>;

const CODIGOS: Record<Capitulo, string[]> = {
  pico: [
    "función merge_sort(a):",
    "    si longitud(a) ≤ 1: devolver a",
    "    izq ← merge_sort(copia de la mitad izquierda)",
    "    der ← merge_sort(copia de la mitad derecha)",
    "    r ← array nuevo de longitud(a)",
    "    mezclar izq y der en r",
    "    devolver r",
  ],
  entradas: [
    "para cada entrada de n valores:",
    "    contar comparaciones de insercion(entrada)",
    "    contar comparaciones de merge_sort(entrada)",
    "    elegir la cuenta menor",
  ],
  cruce: [
    "para cada número de inversiones:",
    "    a ← n valores con esas inversiones",
    "    contar comparaciones de insercion(a)",
    "    contar comparaciones de merge_sort(a)",
  ],
};

const LIMITES: Record<Capitulo, { max: number; inicial: string }> = {
  pico: { max: 100000, inicial: "1024" },
  entradas: { max: 5000, inicial: "1000" },
  cruce: { max: 5000, inicial: "1000" },
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  pico: [
    { nombre: "16", texto: "16" },
    { nombre: "100 000", texto: "100000" },
  ],
  entradas: [
    { nombre: "100", texto: "100" },
    { nombre: "5000", texto: "5000" },
  ],
  cruce: [
    { nombre: "100", texto: "100" },
    { nombre: "5000", texto: "5000" },
  ],
};

function trazar(c: Capitulo, n: number): Paso[] {
  if (c === "pico") return pasosMemoria(medirMemoria(n));
  if (c === "entradas") return pasosEntradas(medirEntradas(n));
  return pasosCruce(medirCruce(n));
}

const corto = (f: FilaEntrada) => (f.id === "casi" ? "Casi" : f.nombre);

export default function EscenaCruce(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const c = props.capitulo;
  const r = usarPasos<Paso>(
    () => raiz,
    () => trazar(c, Number(LIMITES[c].inicial)),
  );
  const paso = r.paso;
  const [error, setError] = createSignal("");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const hasta = createMemo(() =>
    r.espera() && c !== "pico" ? paso().hasta - 1 : paso().hasta,
  );

  const medida = createMemo<Medida>(() => {
    if (c === "pico") {
      const m = (paso() as PasoMemoria).medida;
      return {
        forma: "linea",
        marcas: m.vivas.map(
          (_, k) => `${Math.round((k / (m.vivas.length - 1)) * 100)} %`,
        ),
        ejeX: "Avance de la ejecución",
        ejeY: "Celdas extra vivas",
        hasta: hasta(),
        series: [
          { nombre: "Copias", valores: m.vivas, tono: "heroe" },
          {
            nombre: "Un auxiliar",
            valores: m.vivas.map(() => m.n),
            tono: "referencia",
          },
        ],
      };
    }
    if (c === "entradas") {
      const f = paso().filas as readonly FilaEntrada[];
      return {
        forma: "barras",
        marcas: f.map(corto),
        ejeX: "Entrada",
        ejeY: "Comparaciones",
        log: true,
        compacto: true,
        hasta: hasta(),
        series: [
          {
            nombre: "Inserción",
            valores: f.map((x) => x.insercion),
            tono: "heroe",
          },
          {
            nombre: "Merge sort",
            valores: f.map((x) => x.mezcla),
            tono: "base",
          },
        ],
      };
    }
    const f = paso().filas as readonly FilaCruce[];
    return {
      forma: "linea",
      marcas: f.map((x) => cifra(x.inversiones)),
      ejeX: "Inversiones de la entrada",
      ejeY: "Comparaciones",
      log: true,
      compacto: true,
      hasta: hasta(),
      series: [
        {
          nombre: "Inserción",
          valores: f.map((x) => x.insercion),
          tono: "heroe",
        },
        { nombre: "Merge sort", valores: f.map((x) => x.mezcla), tono: "base" },
      ],
    };
  });

  let pintada: unknown;
  createEffect(
    () => ({ g: grafica(), m: medida(), clave: r.pasos() }),
    ({ g, m, clave }) => {
      if (!g) return;
      g.pintar(m, clave !== pintada, !reducido());
      pintada = clave;
    },
  );

  onSettled(() => {
    if (!lienzo) return;
    const nodo = lienzo;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(nodo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(nodo));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 8,
      max: LIMITES[c].max,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(c, l.valores[0]!));
  };
  const lineas = () =>
    CODIGOS[c].map((texto, k) => ({
      texto,
      activa:
        !r.espera() &&
        (c === "pico"
          ? k >= 2 && k <= 5
          : c === "entradas"
            ? k === 1 || k === 2
            : k >= 2),
    }));

  const memoria = () => (paso() as PasoMemoria).medida;
  const tabla = () =>
    paso().filas.slice(0, hasta()) as readonly (FilaEntrada | FilaCruce)[];
  const vivas = () =>
    (paso().filas as readonly number[]).slice(0, hasta()).at(-1) ?? 0;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        ref={lienzo}
        role="img"
        aria-label={
          c === "pico"
            ? "Celdas extra vivas a lo largo de una ejecución de merge sort, medidas."
            : "Comparaciones de la inserción y de merge sort, medidas. Los datos están en la tabla de abajo."
        }
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <Show
        when={c === "pico"}
        fallback={
          <table class="w-full border-collapse font-mono text-[13px]">
            <caption class="pb-1 text-left font-sans type-caption text-muted-foreground">
              Comparaciones contadas en este navegador
            </caption>
            <thead>
              <tr class="text-left text-muted-foreground">
                <th scope="col" class="py-1 pr-2 font-normal">
                  {c === "entradas" ? "Entrada" : "Inversiones"}
                </th>
                <th scope="col" class="py-1 pr-2 text-right font-normal">
                  Inserción
                </th>
                <th scope="col" class="py-1 text-right font-normal">
                  Merge sort
                </th>
              </tr>
            </thead>
            <tbody>
              <For each={tabla()}>
                {(f) => (
                  <tr class="border-t border-border">
                    <td class="py-1 pr-2 font-sans">
                      {"nombre" in f ? f.nombre : cifra(f.inversiones)}
                    </td>
                    <td class="py-1 pr-2 text-right">{cifra(f.insercion)}</td>
                    <td class="py-1 text-right">{cifra(f.mezcla)}</td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        }
      >
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato nombre="Celdas vivas ahora" valor={cifra(vivas())} activa />
          <Dato
            nombre="Pico"
            valor={r.i() === r.pasos().length - 1 ? cifra(memoria().pico) : "—"}
          />
          <Dato nombre="Un solo auxiliar" valor={cifra(memoria().n)} />
          <Dato nombre="Marcos de pila" valor={String(memoria().marcos)} />
        </div>
      </Show>

      <CampoDatos
        etiqueta="Tu n"
        inicial={LIMITES[c].inicial}
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}
