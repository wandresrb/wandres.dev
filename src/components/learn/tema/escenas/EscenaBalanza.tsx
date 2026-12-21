/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  pasosBajadas,
  pasosFases,
  pasosFiltro,
  pasosMezcla,
  pasosSaltos,
  type FlujoFiltro,
  type LlamadaBajar,
  type PasoBalanza,
} from "@lib/study/escenas/heap-aplicado";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "bajadas" | "fases" | "saltos" | "filtro" | "mezcla";

const CODIGO: Record<Capitulo, { lineas: string[]; activas: number[] }> = {
  bajadas: {
    lineas: [
      "para cada llamada a bajar(a, i, tam):",
      "    niveles ← 0",
      "    mientras a[i] tenga que bajar:",
      "        intercambiar con su hijo mayor",
      "        niveles ← niveles + 1",
      "    dibujar una barra de alto niveles",
    ],
    activas: [4, 5],
  },
  fases: {
    lineas: [
      "para cada n de 1000 a 64 000:",
      "    a ← n valores barajados",
      "    contar en construir(a)",
      "    contar en extraer(a)",
    ],
    activas: [2, 3],
  },
  saltos: {
    lineas: [
      "función tocar(posición):",
      "    t ← ⌊posición / 8⌋    # el trozo de 8 valores",
      "    si t está en la caché:",
      "        acierto",
      "    si no:",
      "        fallo; traer t y echar el más viejo",
    ],
    activas: [5],
  },
  filtro: {
    lineas: [
      "para cada k:",
      "    contar en top_k(flujo, k)",
      "contar en ordenar(flujo barajado)",
      "# cota: n × (1 + 2 × ⌊log₂ k⌋)",
    ],
    activas: [1],
  },
  mezcla: {
    lineas: [
      "para cada k:",
      "    listas ← k listas de 500, intercaladas",
      "    contar comparando todas las cabezas",
      "    contar mezclando de dos en dos",
      "    contar con el heap de cabezas",
    ],
    activas: [2, 3, 4],
  },
};

const FLUJOS: { id: FlujoFiltro; nombre: string }[] = [
  { id: "peor", nombre: "Peor flujo" },
  { id: "azar", nombre: "Al azar" },
];

const ALTO_BARRAS = 200;
const TECHO = 26;
const PIE = 12;

const LEER_N = (texto: string) =>
  leerNumeros(texto, { min: 1000, max: 400000, largoMin: 1, largoMax: 1 });

function Barras(props: {
  llamadas: () => readonly LlamadaBajar[];
  hasta: () => number;
  ancho: () => number;
}) {
  const hechas = () => props.llamadas().slice(0, props.hasta());
  const columna = () => props.ancho() / props.llamadas().length;
  const cambio = () =>
    props.llamadas().filter((l) => l.etapa === "construir").length;
  const mayor = () => Math.max(...props.llamadas().map((l) => l.niveles), 1);
  const unidad = () => (ALTO_BARRAS - TECHO - PIE) / mayor();
  const base = ALTO_BARRAS - PIE;
  const niveles = () => Array.from({ length: mayor() + 1 }, (_, k) => k);
  return (
    <svg
      role="img"
      aria-label={`Una barra por cada llamada a bajar. Hasta ahora ${hechas().length} de ${props.llamadas().length}. Las medias están debajo.`}
      viewBox={`0 0 ${props.ancho()} ${ALTO_BARRAS}`}
      class="h-auto w-full text-foreground"
    >
      <For each={niveles()}>
        {(k) => (
          <line
            x1={0}
            x2={props.ancho()}
            y1={base - k * unidad()}
            y2={base - k * unidad()}
            class="stroke-border"
          />
        )}
      </For>
      <text
        x={2}
        y={base - mayor() * unidad() - 5}
        class="fill-muted-foreground text-[12px]"
      >
        {mayor()} niveles
      </text>
      <text x={2} y={12} class="fill-foreground text-[12px] font-semibold">
        Construir
      </text>
      <text
        x={cambio() * columna() + 6}
        y={12}
        class="fill-foreground text-[12px] font-semibold"
      >
        Extraer
      </text>
      <line
        x1={cambio() * columna()}
        x2={cambio() * columna()}
        y1={0}
        y2={base}
        stroke-width="1.5"
        stroke-dasharray="4 4"
        class="stroke-foreground"
      />
      <For each={hechas()} keyed={false}>
        {(l, k) => {
          const alto = () => Math.max(2, l().niveles * unidad());
          return (
            <rect
              x={k * columna() + 0.5}
              y={base - alto()}
              width={Math.max(1, columna() - 1)}
              height={alto()}
              rx="1"
              class={
                l().etapa === "construir"
                  ? "fill-muted-foreground"
                  : "fill-gold"
              }
            />
          );
        }}
      </For>
    </svg>
  );
}

export default function EscenaBalanza(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [flujo, setFlujo] = createSignal<FlujoFiltro>("peor");
  const [semilla, setSemilla] = createSignal(1);
  const [n, setN] = createSignal(40000);
  const [error, setError] = createSignal("");

  const pasosDe = (): PasoBalanza[] => {
    if (c === "bajadas") return pasosBajadas(semilla());
    if (c === "fases") return pasosFases(semilla());
    if (c === "saltos") return pasosSaltos();
    if (c === "filtro") return pasosFiltro(n(), flujo());
    return pasosMezcla();
  };
  const r = usarPasos<PasoBalanza>(() => raiz, pasosDe);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();

  const hasta = createMemo(() => {
    const h = paso().hasta;
    return h !== undefined && r.espera() ? h - 1 : h;
  });
  const medida = createMemo<Medida>(() => {
    const p = paso();
    const h = hasta();
    return {
      forma: p.forma,
      marcas: p.marcas,
      ejeX: p.ejeX,
      ejeY: p.ejeY,
      series: p.series,
      compacto: c !== "saltos",
      ...(p.log ? { log: true } : {}),
      ...(h === undefined ? {} : { hasta: h }),
    };
  });

  let pintada = "";
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      return { g, m: medida(), clave: `${flujo()}:${semilla()}:${n()}` };
    },
    (v) => {
      if (!v) return;
      v.g.pintar(v.m, v.clave !== pintada, !reducido());
      pintada = v.clave;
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

  const elegirFlujo = (id: FlujoFiltro) => {
    setFlujo(id);
    flush();
    r.cargar(pasosDe());
  };
  const otrosDados = () => {
    setSemilla(semilla() + 1);
    flush();
    r.cargar(pasosDe());
  };
  const enviar = (texto: string) => {
    const l = LEER_N(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    flush();
    r.cargar(pasosDe());
  };
  const lineas = () =>
    CODIGO[c].lineas.map((texto, k) => ({
      texto,
      activa: !r.espera() && CODIGO[c].activas.includes(k),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "filtro"}>
        <div role="group" aria-label="Qué flujo" class="flex flex-wrap gap-2">
          <For each={FLUJOS}>
            {(o) => (
              <button
                type="button"
                aria-pressed={flujo() === o.id ? "true" : "false"}
                class={flujo() === o.id ? PRINCIPAL : BOTON}
                onClick={() => elegirFlujo(o.id)}
              >
                {o.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>
      <Show when={c === "bajadas" || c === "fases"}>
        <div class="flex flex-wrap gap-2">
          <button type="button" class={BOTON} onClick={otrosDados}>
            Otro array
          </button>
        </div>
      </Show>

      <Show
        when={c !== "bajadas"}
        fallback={
          <Barras
            llamadas={() => paso().llamadas ?? []}
            hasta={() => paso().hasta ?? 0}
            ancho={() => ancho() - 40}
          />
        }
      >
        <div
          ref={lienzo}
          role="img"
          aria-label={`${paso().ejeY} según ${paso().ejeX}: ${paso()
            .series.map((s) => s.nombre)
            .join(", ")}. Los números están debajo.`}
          class="h-[clamp(14rem,32dvh,22rem)] w-full"
        />
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <For each={paso().datos} keyed={false}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={r.espera() && d().oculto ? "?" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <Show when={c === "filtro"}>
        <CampoDatos
          etiqueta="Tu n, de 1000 a 400 000"
          inicial="40000"
          accion="Medir"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "Mil", texto: "1000" },
            { nombre: "Los 400 000 del texto", texto: "400000" },
          ]}
        />
      </Show>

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
