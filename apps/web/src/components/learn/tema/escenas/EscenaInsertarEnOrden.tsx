/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarCorrimiento,
  trazarDesplazar,
  type Carril,
  type ModoCorrimiento,
  type PasoCorrimiento,
} from "@lib/study/escenas/insercion";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "intercambio" | "direccion";

const INICIAL = "2, 4, 5, 6, 1, 3";
const CELDA_MAX = 60;

function leer(texto: string) {
  const l = leerNumeros(texto, { largoMin: 2, largoMax: 8 });
  if (l.ok && l.valores.every((v, k) => k === 0 || l.valores[k - 1]! <= v))
    return {
      ok: false as const,
      error: "Ese array ya está en orden: dale uno con algo fuera de sitio.",
    };
  return l;
}

const primero = leer(INICIAL);
const BASE = primero.ok ? primero.valores : [2, 1];

export default function EscenaInsertarEnOrden(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "intercambio"} fallback={<Direccion />}>
      <Intercambio />
    </Show>
  );
}

function Fila(props: {
  nombre: string;
  carril: () => Carril;
  ancho: () => number;
}) {
  const lienzo = () => props.ancho() - 40;
  const n = () => props.carril().celdas.length;
  const celda = () => Math.min(CELDA_MAX, lienzo() / n());
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const lado = () => Math.min(52, celda() - 4);
  return (
    <div class="flex flex-col gap-1">
      <div class="flex items-baseline justify-between gap-2">
        <span class="type-label">{props.nombre}</span>
        <span class="font-mono text-lg font-semibold">
          {props.carril().escrituras}{" "}
          <span class="font-sans type-caption text-muted-foreground">
            {props.carril().escrituras === 1 ? "escritura" : "escrituras"}
          </span>
        </span>
      </div>
      <svg
        role="img"
        aria-label={`${props.nombre}: ${props.carril().celdas.join(", ")}. ${props.carril().escrituras} escrituras.`}
        viewBox={`0 0 ${lienzo()} ${lado() + 16}`}
        class="h-auto w-full text-foreground"
      >
        <For each={props.carril().celdas}>
          {(v, k) => (
            <g>
              <rect
                x={x0() + k() * celda() + 2}
                y={2}
                width={celda() - 4}
                height={lado()}
                rx="10"
                stroke-width="1.5"
                data-foco={
                  props.carril().escritas.includes(k()) ? "" : undefined
                }
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={x0() + k() * celda() + celda() / 2}
                y={2 + lado() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[18px] font-semibold"
              >
                {v}
              </text>
            </g>
          )}
        </For>
        <For
          each={Array.from({ length: props.carril().escrituras }, (_, k) => k)}
        >
          {(k) => (
            <rect
              x={x0() + 2 + k * 11}
              y={lado() + 8}
              width="8"
              height="6"
              rx="2"
              class="fill-gold"
            />
          )}
        </For>
      </svg>
    </div>
  );
}

function Intercambio() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarDesplazar(BASE),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarDesplazar(l.valores));
  };
  const lineas = () =>
    [
      { texto: "# arriba: desplazar" },
      { texto: "mientras j ≥ 0 y a[j] > clave:" },
      { texto: "    a[j + 1] ← a[j]", activa: paso().fase === "mueve" },
      { texto: "    j ← j − 1" },
      { texto: "a[j + 1] ← clave", activa: paso().fase === "final" },
      { texto: "" },
      { texto: "# abajo: intercambiar" },
      { texto: "mientras j ≥ 0 y a[j] > a[j + 1]:" },
      {
        texto: "    intercambiar a[j] y a[j + 1]",
        activa: paso().fase === "mueve",
      },
      { texto: "    j ← j − 1" },
    ].map((l) => ({ ...l, activa: !r.espera() && l.activa }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Fila nombre="Desplazar" carril={() => paso().desplazar} ancho={ancho} />
      <Fila
        nombre="Intercambiar"
        carril={() => paso().intercambiar}
        ancho={ancho}
      />
      <p class="m-0 type-caption text-muted-foreground">
        Las casillas iluminadas son las escritas en este paso. Abajo, durante la
        vuelta la clave siempre está en el array; arriba solo vive en clave.
      </p>
      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL}
        accion="Comparar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Al revés", texto: "6, 5, 4, 3, 2, 1" },
          { nombre: "Un solo valor que pasar", texto: "1, 2, 4, 3" },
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

const MODOS: { id: ModoCorrimiento; nombre: string }[] = [
  { id: "bien", nombre: "De derecha a izquierda" },
  { id: "izquierda", nombre: "De izquierda a derecha" },
  { id: "sin-clave", nombre: "Sin guardar la clave" },
];

const CODIGOS: Record<
  ModoCorrimiento,
  { texto: string; fases?: readonly PasoCorrimiento["fase"][] }[]
> = {
  bien: [
    { texto: "clave ← a[i]", fases: ["guarda"] },
    { texto: "para k desde i − 1 bajando hasta p:" },
    { texto: "    a[k + 1] ← a[k]", fases: ["copia"] },
    { texto: "a[p] ← clave", fases: ["pone"] },
  ],
  izquierda: [
    { texto: "clave ← a[i]", fases: ["guarda"] },
    { texto: "para k desde p subiendo hasta i − 1:  # error" },
    { texto: "    a[k + 1] ← a[k]", fases: ["copia"] },
    { texto: "a[p] ← clave", fases: ["pone"] },
  ],
  "sin-clave": [
    { texto: "# error: nadie guarda a[i]" },
    { texto: "para k desde i − 1 bajando hasta p:" },
    { texto: "    a[k + 1] ← a[k]", fases: ["copia"] },
    { texto: "a[p] ← a[i]", fases: ["pone"] },
  ],
};

function Direccion() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [modo, setModo] = createSignal<ModoCorrimiento>("bien");
  const [a, setA] = createSignal<readonly number[]>(BASE);
  const r = usarPasos(
    () => raiz,
    () => trazarCorrimiento(BASE, "bien"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().celdas.length;
  const celda = createMemo(() => Math.min(72, lienzo() / n()));
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const lado = () => Math.min(64, celda() - 4);
  const yFila = 58;

  const elegir = (m: ModoCorrimiento) => {
    setModo(m);
    r.cargar(trazarCorrimiento(a(), m));
  };
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
    r.cargar(trazarCorrimiento(l.valores, modo()));
  };
  const celdas = () =>
    r.espera() ? r.pasos()[r.i() - 1]!.celdas : paso().celdas;
  const copiando = () => !r.espera() && paso().fase === "copia";
  const lineas = () =>
    CODIGOS[modo()].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Forma de abrir el hueco"
        class="flex flex-wrap gap-2"
      >
        <For each={MODOS}>
          {(m) => (
            <button
              type="button"
              aria-pressed={modo() === m.id ? "true" : "false"}
              class={modo() === m.id ? PRINCIPAL : BOTON}
              onClick={() => elegir(m.id)}
            >
              {m.nombre}
            </button>
          )}
        </For>
      </div>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="clave"
          valor={paso().clave === undefined ? "—" : String(paso().clave)}
          activa={paso().fase === "guarda"}
        />
        <Dato
          nombre="Valores perdidos"
          valor={
            paso().perdidos.length ? paso().perdidos.join(", ") : "Ninguno"
          }
          activa={paso().perdidos.length > 0}
        />
      </div>

      <svg
        role="img"
        aria-label={`Memoria: ${celdas().join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${yFila + lado() + 26}`}
        class="h-auto w-full text-foreground"
      >
        <For each={celdas().map((_, k) => k)}>
          {(k) => (
            <g>
              <rect
                x={x0() + k * celda() + 2}
                y={yFila}
                width={celda() - 4}
                height={lado()}
                rx="10"
                stroke-width="1.5"
                data-foco={copiando() && paso().hacia === k ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={x0() + k * celda() + celda() / 2}
                y={yFila + lado() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[18px] font-semibold"
              >
                {celdas()[k]}
              </text>
              <text
                x={x0() + k * celda() + celda() / 2}
                y={yFila + lado() + 20}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[13px]"
              >
                {k}
              </text>
            </g>
          )}
        </For>
        <Show when={paso().desde !== undefined && paso().fase === "copia"}>
          <Vuelo
            x={() => x0() + (paso().desde ?? 0) * celda() + celda() / 2}
            y={() => yFila - 4}
          >
            <path
              d={`M0 0 C0 -44 ${celda()} -44 ${celda()} -6`}
              fill="none"
              stroke-width="2.5"
              class="stroke-gold"
            />
            <path d={`M${celda()} 0 l-6 -9 l12 0 Z`} class="fill-gold" />
          </Vuelo>
        </Show>
      </svg>

      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL}
        accion="Abrir el hueco"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Al revés", texto: "5, 4, 3, 2, 1" },
          { nombre: "Con repetidos", texto: "3, 3, 4, 1" },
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
