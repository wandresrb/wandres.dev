/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  BUSQUEDAS,
  INSERCIONES,
  cifra,
  leerOperaciones,
  mapaDe,
  puntoDelMapa,
  trazarCinta,
  trazarMapa,
  type Inicio,
  type MedidaFlujo,
  type Operacion,
  type PasoCinta,
  type Pieza,
} from "@lib/study/escenas/busqueda";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "cinta" | "mapa";

const CODIGO: { texto: string; fases?: readonly PasoCinta["fase"][] }[] = [
  { texto: "función poner_en_orden(a, v):" },
  { texto: "    i ← primera posición con a[i] ≥ v", fases: ["anuncia"] },
  { texto: "    desplazar a[i..] un lugar", fases: ["poner"] },
  { texto: "    a[i] ← v", fases: ["poner"] },
  { texto: "" },
  { texto: "función poner_al_final(a, v):" },
  { texto: "    agregar v al final de a", fases: ["poner"] },
  { texto: "" },
  { texto: "buscar: binaria en el ordenado,", fases: ["buscar"] },
  { texto: "        lineal en el otro", fases: ["buscar"] },
];

const VALORES = [20, 35, 50, 65, 80];
const INICIAL = "10 40 5 1 ?70";
const CELDA_MAX = 62;
const CELDA_ALTO = 46;
const ALTO = 196;
const FILA_A = 26;
const FILA_B = 126;

const etiqueta = (op: Operacion) =>
  op.tipo === "poner" ? `+${op.v}` : `?${op.v}`;

function Fila(props: {
  piezas: () => readonly Pieza[];
  y: number;
  celda: () => number;
  x0: () => number;
  nueva: () => number | undefined;
  miradas: () => readonly number[];
}) {
  return (
    <For each={props.piezas()}>
      {(p, k) => (
        <Vuelo x={() => props.x0() + k() * props.celda()} y={() => props.y}>
          <rect
            x={2}
            width={props.celda() - 4}
            height={CELDA_ALTO}
            rx="8"
            stroke-width="1.5"
            data-foco={
              props.nueva() === p.id || props.miradas().includes(k())
                ? ""
                : undefined
            }
            class="escena-cubeta transition-colors duration-200"
          />
          <text
            x={props.celda() / 2}
            y={CELDA_ALTO / 2}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[15px] font-semibold"
          >
            {p.v}
          </text>
        </Vuelo>
      )}
    </For>
  );
}

function Cinta() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const primero = leerOperaciones(INICIAL);
  const r = usarPasos(
    () => raiz,
    () => trazarCinta(VALORES, primero.ok ? primero.ops : []),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const largo = () => Math.max(paso().orden.length, paso().suelto.length, 8);
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / largo()));
  const x0 = () => (lienzo() - celda() * largo()) / 2;
  const enviar = (texto: string) => {
    const l = leerOperaciones(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarCinta(VALORES, l.ops));
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <ol
        aria-label="Operaciones"
        class="m-0 flex list-none flex-wrap gap-1.5 p-0"
      >
        <For each={paso().ops}>
          {(op, k) => (
            <li
              aria-current={k() === paso().k ? "step" : undefined}
              data-activa={k() === paso().k ? "" : undefined}
              class={[
                "escena-estacion rounded-xl px-3 py-1.5 font-mono text-sm font-semibold",
                { "opacity-50": k() < paso().k },
              ]}
            >
              {etiqueta(op)}
            </li>
          )}
        </For>
      </ol>

      <svg
        role="img"
        aria-label={`Con orden: ${paso()
          .orden.map((p) => p.v)
          .join(", ")}. Sin orden: ${paso()
          .suelto.map((p) => p.v)
          .join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <text
          x={x0() + 2}
          y={FILA_A - 8}
          class="fill-muted-foreground text-[13px]"
        >
          Mantener el orden
        </text>
        <Fila
          piezas={() => paso().orden}
          y={FILA_A}
          celda={celda}
          x0={x0}
          nueva={() => paso().nueva}
          miradas={() => paso().miradasOrden}
        />
        <text
          x={x0() + 2}
          y={FILA_B - 8}
          class="fill-muted-foreground text-[13px]"
        >
          Sin mantener el orden
        </text>
        <Fila
          piezas={() => paso().suelto}
          y={FILA_B}
          celda={celda}
          x0={x0}
          nueva={() => paso().nueva}
          miradas={() => paso().miradasSuelto}
        />
      </svg>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Con orden"
          valor={String(paso().costoOrden)}
          activa={paso().costoOrden < paso().costoSuelto}
        />
        <Dato
          nombre="Sin orden"
          valor={String(paso().costoSuelto)}
          activa={paso().costoSuelto < paso().costoOrden}
        />
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Cada valor desplazado es una escritura, escribir el valor nuevo es otra,
        y cada valor mirado es una comparación. Oro: quien va ganando.
      </p>

      <CampoDatos
        etiqueta="Número para insertar, ?número para buscar"
        inicial={INICIAL}
        accion="Correr"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Solo inserciones", texto: "1 2 3 4 5 6 7" },
          { nombre: "Solo búsquedas", texto: "?70 ?20 ?35 ?99 ?50 ?1 ?65" },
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

const CODIGO_MAPA = [
  "con_orden = ordenar_si_hace_falta",
  "          + desplazados + inserciones + q × binaria",
  "sin_orden = inserciones + q × lineal",
];

const INICIOS: { id: Inicio; nombre: string }[] = [
  { id: "ordenado", nombre: "Empieza ordenado" },
  { id: "suelto", nombre: "Empieza sin ordenar" },
];

function Mapa() {
  let raiz: HTMLDivElement | undefined;
  const guia = trazarMapa();
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => guia,
  );
  const paso = r.paso;
  const ir = (inicio: Inicio, inserciones: number, busquedas: number) => {
    const mapa = inicio === paso().inicio ? paso().mapa : mapaDe(inicio);
    r.cargar([...guia, puntoDelMapa(inicio, inserciones, busquedas, mapa)]);
    r.irA(guia.length);
  };
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 0,
      max: 2000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    ir(paso().inicio, l.valores[0]!, l.valores[1]!);
  };
  const lineas = () =>
    CODIGO_MAPA.map((texto) => ({ texto, activa: !r.espera() }));
  const veces = (c: MedidaFlujo) =>
    Math.round(
      Math.max(c.conOrden, c.sinOrden) / Math.min(c.conOrden, c.sinOrden),
    );
  const elegida = (c: MedidaFlujo) =>
    c.inserciones === paso().punto.inserciones &&
    c.busquedas === paso().punto.busquedas;
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Con orden"
          valor={r.espera() ? "?" : cifra(paso().punto.conOrden)}
          activa={!r.espera() && paso().punto.gana === "orden"}
        />
        <Dato
          nombre="Sin orden"
          valor={r.espera() ? "?" : cifra(paso().punto.sinOrden)}
          activa={!r.espera() && paso().punto.gana === "sin"}
        />
      </div>

      <div
        role="group"
        aria-label="Cómo empieza el array"
        class="flex flex-wrap gap-2"
      >
        <For each={INICIOS}>
          {(o) => (
            <button
              type="button"
              aria-pressed={paso().inicio === o.id ? "true" : "false"}
              data-activa={paso().inicio === o.id ? "" : undefined}
              class="escena-estacion min-h-11 flex-1 rounded-2xl px-3 py-2 type-label focus-ring"
              onClick={() =>
                ir(o.id, paso().punto.inserciones, paso().punto.busquedas)
              }
            >
              {o.nombre}
            </button>
          )}
        </For>
      </div>

      <div
        role="group"
        aria-label="Mapa: quién gana con 500 valores"
        class="grid grid-cols-[2.5rem_repeat(6,minmax(0,1fr))] gap-1"
      >
        <span class="self-end type-caption leading-tight text-muted-foreground">
          inser. \ busq.
        </span>
        <For each={BUSQUEDAS}>
          {(q) => (
            <span class="self-end text-center font-mono text-xs text-muted-foreground">
              {q}
            </span>
          )}
        </For>
        <For each={paso().mapa}>
          {(fila, i) => (
            <>
              <span class="self-center text-right font-mono text-xs text-muted-foreground">
                {INSERCIONES[i()]}
              </span>
              <For each={fila}>
                {(c) => (
                  <button
                    type="button"
                    aria-pressed={elegida(c) ? "true" : "false"}
                    aria-label={
                      r.espera()
                        ? `${c.inserciones} inserciones y ${c.busquedas} búsquedas`
                        : `${c.inserciones} inserciones y ${c.busquedas} búsquedas: con orden ${cifra(c.conOrden)}, sin orden ${cifra(c.sinOrden)}`
                    }
                    class={[
                      "mapa-celda flex min-h-11 flex-col items-center justify-center rounded-lg font-mono text-[11px] leading-tight transition-colors duration-200 focus-ring",
                      r.espera()
                        ? "bg-muted text-muted-foreground"
                        : c.gana === "orden"
                          ? "bg-gold/30 text-foreground"
                          : "bg-muted text-foreground",
                      {
                        "outline-2 outline-offset-1 outline-foreground":
                          elegida(c),
                      },
                    ]}
                    onClick={() =>
                      ir(paso().inicio, c.inserciones, c.busquedas)
                    }
                  >
                    <Show when={!r.espera()} fallback="?">
                      <span class="font-semibold">
                        {c.gana === "orden"
                          ? "orden"
                          : c.gana === "sin"
                            ? "sin"
                            : "="}
                      </span>
                      <span>×{veces(c)}</span>
                    </Show>
                  </button>
                )}
              </For>
            </>
          )}
        </For>
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Filas: inserciones. Columnas: búsquedas. Cada casilla dice quién gana y
        por cuántas veces. Toca una para ver sus cifras.
      </p>

      <CampoDatos
        etiqueta="Inserciones y búsquedas"
        inicial="500, 5"
        accion="Medir"
        error={error}
        alEnviar={enviar}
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

export default function EscenaCambios(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "cinta"} fallback={<Mapa />}>
      <Cinta />
    </Show>
  );
}
