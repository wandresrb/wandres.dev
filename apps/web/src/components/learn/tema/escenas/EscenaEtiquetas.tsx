/** @jsxImportSource solid-js */
import {
  For,
  Show,
  batch,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { miles } from "@lib/study/escenas/bfs";
import {
  leerPares,
  trazarFusion,
  trazarLista,
  type PasoFusion,
  type PasoLista,
  type ReglaLista,
} from "@lib/study/escenas/expansion-minima";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Lateral, reducido } from "./comun";
import { CLASE_RAIZ, NOTA } from "./dijkstra-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "lista" | "costo";

const CADENA = "0-1, 1-2, 2-3, 3-4, 4-5";

const EJEMPLOS = [
  { nombre: "Una cadena", texto: CADENA },
  { nombre: "De dos en dos", texto: "0-1, 2-3, 0-2, 4-5, 0-4" },
  { nombre: "Con repetido", texto: "a-b, b-c, a-c" },
];

const CODIGO_LISTA: { texto: string; fases?: readonly PasoLista["fase"][] }[] =
  [
    { texto: "función find(x):" },
    { texto: "    devolver grupo[x]", fases: ["inicio"] },
    { texto: "función union(a, b):" },
    { texto: "    si grupo[a] = grupo[b]:", fases: ["lee", "juntos"] },
    { texto: "        devolver", fases: ["juntos"] },
    { texto: "    para cada x del grupo que cambia:", fases: ["reetiqueta"] },
    { texto: "        grupo[x] ← la otra etiqueta", fases: ["reetiqueta"] },
  ];

const LOSA = 40;
const JUNTO = 2;
const APARTE = 10;
const Y_LOSA = 26;
const Y_CASILLA = 112;
const TOPE_BARRA = 60;
const ALTO_LISTA = Y_CASILLA + 40 + 22 + TOPE_BARRA;

function Lista() {
  let raiz: HTMLDivElement | undefined;
  const primero = leerPares(CADENA);
  if (!primero.ok) throw new Error(primero.error);
  const [datos, setDatos] = createSignal({
    nombres: primero.nombres,
    pares: primero.pares,
  });
  const [regla, setRegla] = createSignal<ReglaLista>("primera");
  const [error, setError] = createSignal("");
  const pasosDe = () =>
    trazarLista(datos().nombres, datos().pares, regla(), true);
  const r = usarPasos<PasoLista>(
    () => raiz,
    () => pasosDe(),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const nombres = () => datos().nombres;
  const V = () => nombres().length;

  const lugares = createMemo(() => {
    const p = paso();
    const grupos = [...new Set(p.grupo)];
    const xs: number[] = [];
    const cajas: { x: number; ancho: number }[] = [];
    let x = 0;
    for (const g of grupos) {
      const miembros = p.grupo.flatMap((e, i) => (e === g ? [i] : []));
      const inicio = x;
      for (const i of miembros) {
        xs[i] = x;
        x += LOSA + JUNTO;
      }
      cajas.push({ x: inicio, ancho: x - JUNTO - inicio });
      x += APARTE - JUNTO;
    }
    const usado = x - APARTE;
    const corrido = (lienzo() - usado) / 2;
    return {
      xs: xs.map((v) => v + corrido),
      cajas: cajas.map((c) => ({ ...c, x: c.x + corrido })),
    };
  });
  const casilla = () => Math.min(64, lienzo() / V());
  const xCasilla = (i: number) =>
    (lienzo() - casilla() * V()) / 2 + i * casilla();
  const mayor = createMemo(() => Math.max(1, ...r.pasos().at(-1)!.cambios));

  const enviar = (texto: string) => {
    const l = leerPares(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setDatos({ nombres: l.nombres, pares: l.pares });
      r.cargar(pasosDe());
    });
  };
  const lineas = () =>
    CODIGO_LISTA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Selector
        etiqueta="Qué grupo se reetiqueta"
        opciones={[
          { id: "primera", nombre: "El de la primera punta" },
          { id: "menor", nombre: "El menor" },
        ]}
        valor={regla}
        alElegir={(v) =>
          batch(() => {
            setRegla(v);
            r.cargar(pasosDe());
          })
        }
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Lecturas" valor={String(paso().lecturas)} />
        <Dato
          nombre="Escrituras"
          valor={String(paso().escrituras)}
          activa={paso().fase === "reetiqueta"}
        />
      </div>
      <svg
        role="img"
        aria-label={`Etiquetas: ${paso()
          .grupo.map((e, i) => `${nombres()[i]} en el grupo ${nombres()[e]}`)
          .join(", ")}. ${paso().escrituras} escrituras.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_LISTA}`}
        class="h-auto w-full text-foreground"
      >
        <text x={4} y={14} class="fill-muted-foreground text-[12px]">
          Los grupos
        </text>
        <For each={lugares().cajas}>
          {(c) => (
            <rect
              x={c.x - 4}
              y={Y_LOSA - 4}
              width={c.ancho + 8}
              height={LOSA + 8}
              rx="12"
              class="fill-foreground/10"
            />
          )}
        </For>
        <For each={nombres()}>
          {(n, i) => (
            <Vuelo x={() => lugares().xs[i()]!} y={() => Y_LOSA}>
              <rect
                width={LOSA}
                height={LOSA}
                rx="10"
                stroke-width="1.5"
                data-foco={paso().movidos.includes(i()) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={LOSA / 2}
                y={LOSA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[16px] font-semibold"
              >
                {n}
              </text>
            </Vuelo>
          )}
        </For>
        <text
          x={4}
          y={Y_CASILLA - 24}
          class="fill-muted-foreground text-[12px]"
        >
          grupo[x]
        </text>
        <For each={nombres()}>
          {(n, i) => {
            const alto = () => (paso().cambios[i()]! / mayor()) * TOPE_BARRA;
            return (
              <g>
                <text
                  x={xCasilla(i()) + casilla() / 2}
                  y={Y_CASILLA - 6}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {n}
                </text>
                <rect
                  x={xCasilla(i()) + 2}
                  y={Y_CASILLA}
                  width={casilla() - 4}
                  height={40}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={paso().movidos.includes(i()) ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xCasilla(i()) + casilla() / 2}
                  y={Y_CASILLA + 20}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[16px] font-semibold"
                >
                  {nombres()[paso().grupo[i()]!]}
                </text>
                <rect
                  x={xCasilla(i()) + casilla() / 2 - 8}
                  y={Y_CASILLA + 46}
                  width={16}
                  height={alto()}
                  rx="4"
                  class="fill-foreground/40 transition-[height] duration-300"
                />
                <text
                  x={xCasilla(i()) + casilla() / 2}
                  y={Y_CASILLA + 46 + alto() + 14}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {paso().cambios[i()]}
                </text>
              </g>
            );
          }}
        </For>
      </svg>
      <p class={NOTA}>
        La barra bajo cada casilla cuenta cuántas veces cambió su etiqueta.
      </p>
      <CampoDatos
        etiqueta="Tus uniones: parejas como a-b, hasta 6 vértices"
        inicial={CADENA}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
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

const CODIGO_COSTO = [
  "para cada representación:",
  "    ejecutar su peor caso con V y E",
  "    contar cada casilla leída o escrita",
];

const MARCAS = ["Primera punta", "Menor", "Rango, cota", "Medido"];

const V_MAX = 5000;
const E_MAX = 200000;

function Costo() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const r = usarPasos<PasoFusion>(
    () => raiz,
    () => trazarFusion(2000, 50000),
  );
  const paso = r.paso;
  const medida = createMemo<Medida>(() => {
    const { costo, hasta } = paso();
    return {
      forma: "barras",
      marcas: MARCAS,
      ejeX: "Representación",
      ejeY: "Pasos",
      series: [
        {
          nombre: "Pasos",
          valores: [costo.primera, costo.menor, costo.cota, costo.medido],
          tono: "heroe",
        },
      ],
      log: true,
      compacto: true,
      hasta,
    };
  });
  let pintada: PasoFusion["costo"] | undefined;
  createEffect(() => {
    const g = grafica();
    if (!g) return;
    const m = medida();
    g.pintar(m, paso().costo !== pintada, !reducido());
    pintada = paso().costo;
  });
  onMount(() => {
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
    onCleanup(() => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    });
  });
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: E_MAX,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    const [V, E] = l.valores as [number, number];
    if (V > V_MAX) return setError(`Usa V de hasta ${miles(V_MAX)}.`);
    if (E < V - 1)
      return setError(
        `Con ${V} vértices, conectar pide al menos ${V - 1} aristas.`,
      );
    if (E > (V * (V - 1)) / 2)
      return setError(
        `Con ${V} vértices no caben ${miles(E)} aristas distintas.`,
      );
    setError("");
    r.cargar(trazarFusion(V, E));
  };
  const lineas = () =>
    CODIGO_COSTO.map((texto, k) => ({ texto, activa: !r.espera() && k > 0 }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div
        ref={lienzo}
        role="img"
        aria-label={`Pasos en el peor caso. Lista por la primera punta: ${paso().costo.primera}. Lista por el menor: ${paso().costo.menor}. Union-find, cota: ${paso().costo.cota}. Medido: ${paso().costo.medido}.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Lista, primera punta"
          valor={miles(paso().costo.primera)}
          activa={paso().hasta === 1}
        />
        <Dato
          nombre="Lista, menor"
          valor={miles(paso().costo.menor)}
          activa={paso().hasta === 2}
        />
        <Dato
          nombre="Rango, cota"
          valor={paso().hasta >= 3 ? miles(paso().costo.cota) : "—"}
          activa={paso().hasta === 3}
        />
        <Dato
          nombre="Rango y compresión"
          valor={paso().hasta >= 4 ? miles(paso().costo.medido) : "—"}
          activa={paso().hasta === 4}
        />
      </div>
      <p class={NOTA}>
        Ejecutado en tu navegador. El eje vertical multiplica por 10 en cada
        marca.
      </p>
      <CampoDatos
        etiqueta="V y E"
        inicial="2000, 50000"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Pequeño", texto: "100, 500" },
          { nombre: "Denso", texto: "1000, 150000" },
        ]}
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

export default function EscenaEtiquetas(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "lista"} fallback={<Costo />}>
      <Lista />
    </Show>
  );
}
