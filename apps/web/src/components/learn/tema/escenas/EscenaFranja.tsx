/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  LARGOS,
  trazarFranja,
  trazarMyers,
} from "@lib/study/escenas/distancia-de-edicion";
import { leerPalabras } from "@lib/study/escenas/programacion-dinamica";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { Selector, lineasDe } from "./rec-partes";

export type Capitulo = "tabla" | "medido" | "myers";

type Cambios = "10" | "100" | "todo";

const LETRAS = 14;

const CODIGO_TABLA = [
  { texto: "para i desde 0 hasta n:" },
  { texto: "    para j desde 0 hasta m:" },
  { texto: "        calcular d[i][j]  # una celda", clave: "celda" },
];

const CODIGO_MYERS = [
  { texto: "función myers(a, b):" },
  { texto: "    para d desde 0 hasta n + m:", clave: "inicio" },
  {
    texto: "        para cada punta alcanzada con d − 1 operaciones:",
    clave: "ronda",
  },
  { texto: "            borrar o insertar una letra", clave: "ronda" },
  {
    texto: "            seguir la diagonal mientras coincidan",
    clave: "ronda",
  },
  { texto: "            si llegó a la esquina: devolver d", clave: "ronda" },
];

const leerCambios = (c: Cambios) => (c === "todo" ? "todo" : Number(c));

function Grafica(props: { conMyers: boolean }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const [cambios, setCambios] = createSignal<Cambios>("10");
  const r = usarPasos(
    () => raiz,
    () => trazarFranja(10, props.conMyers),
  );
  const paso = r.paso;
  const vista = (): Medida => ({
    forma: "linea",
    marcas: [...LARGOS],
    ejeX: "caracteres de cada texto",
    ejeY: "celdas",
    log: true,
    compacto: true,
    hasta: paso().hasta,
    series: props.conMyers
      ? [
          {
            nombre: "Tabla",
            valores: paso().filas.map((f) => f.tabla),
            tono: "base",
          },
          {
            nombre: "Myers",
            valores: paso().filas.map((f) => f.myers),
            tono: "heroe",
          },
        ]
      : [
          {
            nombre: "Celdas",
            valores: paso().filas.map((f) => f.tabla),
            tono: "heroe",
          },
        ],
  });
  createEffect(
    () => [grafica(), paso()] as const,
    ([g]) => {
      g?.pintar(vista(), true, !reducido());
    },
  );
  onSettled(() => {
    if (!lienzo) return;
    let vivo = true;
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    const tamano = new ResizeObserver(() => grafica()?.medir());
    tamano.observe(lienzo);
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(lienzo!));
    });
    return () => {
      vivo = false;
      tema.disconnect();
      tamano.disconnect();
      grafica()?.cerrar();
    };
  });
  const fila = () => paso().filas[paso().hasta - 1]!;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Caracteres" valor={fila().n.toLocaleString("es")} />
        <Dato
          nombre="Celdas de la tabla"
          valor={fila().tabla.toLocaleString("es")}
          activa={!props.conMyers}
        />
        <Show when={props.conMyers}>
          <Dato
            nombre="Celdas de Myers"
            valor={fila().myers.toLocaleString("es")}
            activa
          />
        </Show>
      </div>

      <div ref={lienzo} class="h-72 w-full sm:h-80" />

      <Show when={props.conMyers}>
        <Selector
          etiqueta="Cuánto se parecen los dos textos"
          opciones={[
            { id: "10", nombre: "10 cambios" },
            { id: "100", nombre: "100 cambios" },
            { id: "todo", nombre: "Nada en común" },
          ]}
          valor={cambios}
          alElegir={(v) => {
            setCambios(v);
            r.cargar(trazarFranja(leerCambios(v), true));
          }}
        />
      </Show>

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          lineasDe(
            props.conMyers ? CODIGO_MYERS : CODIGO_TABLA,
            props.conMyers ? "ronda" : paso().linea,
            false,
          )
        }
      >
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

const MARGEN = 18;
const ARRIBA = 20;

function Banda() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarMyers("algoritmos", "logaritmos"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const n = () => paso().a.length;
  const m = () => paso().b.length;
  const lienzo = () => ancho() - 40;
  const lado = () => Math.min(30, (lienzo() - MARGEN) / (m() + 1));
  const x0 = () => MARGEN + (lienzo() - MARGEN - lado() * (m() + 1)) / 2;
  const alto = () => ARRIBA + lado() * (n() + 1) + 2;
  const pares = createMemo(() =>
    Array.from({ length: n() + 1 }, (_, i) =>
      Array.from({ length: m() + 1 }, (_, j) => [i, j] as const),
    ).flat(),
  );
  const filas = createMemo(() => Array.from({ length: n() }, (_, k) => k));
  const columnas = createMemo(() => Array.from({ length: m() }, (_, k) => k));
  const total = () => (n() + 1) * (m() + 1);
  const enviar = (t: string) => {
    const l = leerPalabras(t, 2, LETRAS);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarMyers(l.palabras[0]!, l.palabras[1]!));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Operaciones admitidas" valor={String(paso().ronda)} />
        <Dato
          nombre="Celdas miradas"
          valor={`${paso().vistas.size} de ${total()}`}
          activa={paso().vistas.has(`${n()},${m()}`)}
        />
      </div>

      <svg
        role="img"
        aria-label={`Tabla de ${paso().a} contra ${paso().b}: miradas ${paso().vistas.size} celdas de ${total()}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={columnas()}>
          {(j) => (
            <text
              x={x0() + (j + 1.5) * lado()}
              y={13}
              text-anchor="middle"
              class="fill-foreground font-mono text-[12px] font-semibold"
            >
              {paso().b[j]}
            </text>
          )}
        </For>
        <For each={filas()}>
          {(i) => (
            <text
              x={x0() - 6}
              y={ARRIBA + (i + 1.5) * lado()}
              text-anchor="end"
              dominant-baseline="central"
              class="fill-foreground font-mono text-[12px] font-semibold"
            >
              {paso().a[i]}
            </text>
          )}
        </For>
        <For each={pares()}>
          {([i, j]) => {
            const c = `${i},${j}`;
            return (
              <g>
                <rect
                  x={x0() + j * lado() + 1}
                  y={ARRIBA + i * lado() + 1}
                  width={lado() - 2}
                  height={lado() - 2}
                  rx="3"
                  stroke-width="1"
                  data-foco={paso().nuevas.has(c) ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show when={paso().vistas.has(c) && !paso().nuevas.has(c)}>
                  <rect
                    x={x0() + j * lado() + 1}
                    y={ARRIBA + i * lado() + 1}
                    width={lado() - 2}
                    height={lado() - 2}
                    rx="3"
                    class="fill-foreground/30"
                  />
                </Show>
              </g>
            );
          }}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Dorado, lo que mira esta ronda; gris, lo que miró antes. Lo claro no se
        calcula nunca.
      </p>

      <CampoDatos
        etiqueta={`Tus dos palabras, hasta ${LETRAS} letras cada una`}
        inicial="algoritmos, logaritmos"
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Casi iguales", texto: "transferencia, transferencias" },
          { nombre: "Nada en común", texto: "abcdefgh, uvwxyzpq" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(CODIGO_MYERS, paso().linea, Boolean(r.espera()))}
      >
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

export default function EscenaFranja(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo !== "myers"} fallback={<Banda />}>
      <Grafica conMyers={props.capitulo === "medido"} />
    </Show>
  );
}
