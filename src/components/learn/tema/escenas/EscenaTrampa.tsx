/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  familiaTrampa,
  numero,
  trazarTecho,
  trazarTrampa,
  type PasoTrampa,
} from "@lib/study/escenas/aproximacion";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Deslizador, Regla, type Carril } from "./aproximacion-partes";
import { Lateral, reducido } from "./comun";

export type Capitulo = "trampa" | "techo";

const VORAZ: { texto: string; fases?: readonly PasoTrampa["fase"][] }[] = [
  { texto: "función voraz(aristas):" },
  { texto: "    C ← conjunto vacío", fases: ["inicio"] },
  { texto: "    mientras quede una arista sin cubrir:", fases: ["mira"] },
  { texto: "        v ← vértice con más aristas sin cubrir", fases: ["mira"] },
  { texto: "        agregar v a C", fases: ["elige"] },
  { texto: "    devolver C", fases: ["fin"] },
];

const MEDIR = [
  "para cada k en tamaños:",
  "    G ← familia(k)",
  "    V ← voraz(G)",
  "    O ← óptimo(G)  # exacto: emparejamiento máximo",
  "    razón ← |V| / |O|",
];

const FILA = 32;
const CABEZA = 30;
const RADIO = 14;

function Trampa() {
  let raiz: HTMLDivElement | undefined;
  let caja: HTMLDivElement | undefined;
  const [k, setK] = createSignal(6);
  const r = usarPasos(
    () => raiz,
    () => trazarTrampa(k()),
  );
  const ancho = usarAncho(() => caja);
  const paso = r.paso;
  const familia = createMemo(() => familiaTrampa(k()));
  const filas = () => Math.max(k(), familia().derecha.length);
  const alto = () => CABEZA + filas() * FILA;
  const medio = () => ancho() / 2;
  const xL = () => Math.max(56, medio() - 170);
  const xR = () => Math.min(ancho() - 56, medio() + 170);
  const y = (fila: number, total: number) =>
    CABEZA + (filas() - total) * (FILA / 2) + fila * FILA + FILA / 2;
  const lugar = createMemo(() => {
    const f = familia();
    return new Map([
      ...f.izquierda.map(
        (v, i) => [v, { x: xL(), y: y(i, f.izquierda.length) }] as const,
      ),
      ...f.derecha.map(
        (d, i) => [d.id, { x: xR(), y: y(i, f.derecha.length) }] as const,
      ),
    ]);
  });
  const elegido = (v: string) => paso().elegidos.includes(v);

  const cambiar = (n: number) => {
    setK(n);
    r.cargar(trazarTrampa(n));
  };
  const lineas = () =>
    VORAZ.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const carriles = (): Carril[] => [
    { nombre: "Voraz", valor: paso().elegidos.length, tono: "resultado" },
    { nombre: "La izquierda", valor: k(), tono: "base" },
    { nombre: "Óptimo", valor: paso().opt, tono: "base" },
  ];
  const maximo = () => Math.max(familia().derecha.length, k());

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div ref={caja} class="w-full">
        <svg
          role="img"
          aria-label={`${k()} vértices a la izquierda y ${familia().derecha.length} a la derecha. La voraz eligió ${paso().elegidos.length}. Cubiertas ${paso().cubiertas} de ${paso().total} aristas.`}
          viewBox={`0 0 ${ancho()} ${alto()}`}
          class="block h-auto w-full text-foreground"
        >
          <text
            x={xL()}
            y={16}
            text-anchor="middle"
            class="fill-muted-foreground text-[13px]"
          >
            Izquierda
          </text>
          <text
            x={xR()}
            y={16}
            text-anchor="middle"
            class="fill-muted-foreground text-[13px]"
          >
            Derecha
          </text>
          <For each={familia().grafo.aristas}>
            {(a) => {
              const p = () => lugar().get(a.a);
              const q = () => lugar().get(a.b);
              const cubierta = () => elegido(a.a) || elegido(a.b);
              return (
                <Show when={p() && q()}>
                  <line
                    x1={p()!.x}
                    y1={p()!.y}
                    x2={q()!.x}
                    y2={q()!.y}
                    stroke-width={paso().foco === a.a ? 2.5 : 1}
                    class={
                      paso().foco === a.a
                        ? "stroke-gold"
                        : cubierta()
                          ? "stroke-border/40"
                          : "stroke-muted-foreground/70"
                    }
                  />
                </Show>
              );
            }}
          </For>
          <For each={familia().grafo.vertices}>
            {(v) => {
              const p = () => lugar().get(v);
              const grado = () => paso().grados[v] ?? 0;
              return (
                <Show when={p()}>
                  <circle
                    cx={p()!.x}
                    cy={p()!.y}
                    r={RADIO}
                    stroke-width={paso().foco === v ? 3 : 1.5}
                    class={
                      paso().foco === v
                        ? "fill-gold stroke-gold"
                        : elegido(v)
                          ? "fill-foreground/60 stroke-foreground"
                          : "escena-cubeta"
                    }
                  />
                  <Show when={!elegido(v)}>
                    <text
                      x={p()!.x}
                      y={p()!.y + 5}
                      text-anchor="middle"
                      class="fill-foreground font-mono text-[13px] font-semibold"
                    >
                      {grado()}
                    </text>
                  </Show>
                </Show>
              );
            }}
          </For>
        </svg>
      </div>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Aristas cubiertas"
          valor={`${paso().cubiertas} de ${paso().total}`}
        />
        <Dato
          nombre="Razón medida"
          valor={
            paso().opt ? numero(paso().elegidos.length / paso().opt!) : "?"
          }
          activa={paso().fase === "fin"}
        />
      </div>
      <Regla carriles={carriles} maximo={maximo} />
      <Deslizador
        nombre="k, a la izquierda"
        min={4}
        max={9}
        valor={k}
        alCambiar={cambiar}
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

function Techo() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const [version, setVersion] = createSignal(0);
  const r = usarPasos(
    () => raiz,
    () => trazarTecho(128),
  );
  const paso = r.paso;
  const fila = () => paso().filas[paso().hasta - 1]!;
  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: "linea",
      marcas: p.filas.map((f) => f.k),
      ejeX: "k",
      ejeY: "Razón",
      series: [
        {
          nombre: "Voraz",
          valores: p.filas.map((f) => f.razon),
          tono: "heroe",
        },
        {
          nombre: "Factor 2",
          valores: p.filas.map((f) => f.doble / f.opt),
          tono: "base",
        },
        {
          nombre: "Promesa",
          valores: p.filas.map(() => 2),
          tono: "referencia",
        },
      ],
      hasta: p.hasta,
    };
  });
  let pintada = -1;
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      return [g, medida(), version()] as const;
    },
    (next) => {
      if (!next) return;
      const [g, m, v] = next;
      g.pintar(m, v !== pintada, !reducido());
      pintada = v;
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
      min: 6,
      max: 256,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setVersion(version() + 1);
    r.cargar(trazarTecho(l.valores[0]!));
  };
  const lineas = () =>
    MEDIR.map((texto, k) => ({
      texto,
      activa: !r.espera() && k === 4,
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        ref={lienzo}
        role="img"
        aria-label={`Razón medida de la voraz: con k = ${fila().k} vale ${numero(fila().razon)}. La promesa de la otra es 2.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="k" valor={String(fila().k)} />
        <Dato
          nombre="Razón de la voraz"
          valor={numero(fila().razon)}
          activa={fila().razon > 2}
        />
        <Dato nombre="La derecha, medida" valor={String(fila().voraz)} />
        <Dato nombre="k × (1/2 + … + 1/k)" valor={numero(fila().suma)} />
      </div>
      <CampoDatos
        etiqueta="Hasta qué k medir"
        inicial="128"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Hasta 12", texto: "12" },
          { nombre: "Hasta 256", texto: "256" },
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

export default function EscenaTrampa(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "trampa"} fallback={<Techo />}>
      <Trampa />
    </Show>
  );
}
