/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import { leerBusqueda, leerPalabra } from "@lib/study/escenas/cadenas";
import {
  LARGO_SUFIJOS,
  trazarConsulta,
  trazarDoblado,
  trazarOrden,
  type PasoConsulta,
  type PasoDoblado,
  type PasoOrden,
} from "@lib/study/escenas/cadenas-sufijos";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Casilla, letras, type TonoCasilla } from "./cadenas-partes";

export type Capitulo = "ordenar" | "contar" | "doblado";

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const FILA = 34;
const ALTO_LETRA = 28;
const LETRA_MAX = 26;
const X_POSICION = 34;
const X_LETRAS = 64;
const X_ORDEN = 34;
const MARGEN_DERECHO = 20;

const yDe = (fila: number) => 4 + fila * FILA;

function Sufijo(props: {
  t: () => string;
  inicio: number;
  fila: () => number;
  x: number;
  celda: () => number;
  tono: (k: number) => TonoCasilla;
  apagado?: () => boolean;
  sinInicio?: boolean;
  children?: JSX.Element;
}) {
  return (
    <Vuelo
      x={() => 0}
      y={() => yDe(props.fila())}
      class={props.apagado?.() ? "opacity-30" : ""}
    >
      {props.children}
      <Show when={!props.sinInicio}>
        <text
          x={props.x - 6}
          y={ALTO_LETRA / 2 + 5}
          text-anchor="end"
          class="fill-foreground font-mono text-[14px] font-semibold"
        >
          {props.inicio}
        </text>
      </Show>
      <For keyed={false} each={letras(props.t().slice(props.inicio))}>
        {(v, k) => (
          <Casilla
            x={props.x + k * props.celda()}
            y={0}
            w={props.celda()}
            h={ALTO_LETRA}
            letra={v()}
            tono={props.tono(k)}
          />
        )}
      </For>
    </Vuelo>
  );
}

const CODIGO_ORDEN = [
  { texto: "función arreglo_de_sufijos(t):", clave: "ver" },
  { texto: "    inicios ← 0, 1, …, longitud(t) − 1", clave: "ver" },
  { texto: "    ordenar inicios según t[inicio..]", clave: "ordena" },
  { texto: "    devolver inicios", clave: "fin" },
];

function Orden() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoOrden>(
    () => raiz,
    () => trazarOrden("banana", "ana"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().t.length;
  const celda = createMemo(() =>
    Math.min(LETRA_MAX, (lienzo() - X_ORDEN) / n()),
  );
  const filaDe = (inicio: number) => paso().filas.indexOf(inicio);
  const empieza = (inicio: number) => paso().t.startsWith(paso().p, inicio);
  const enviar = (texto: string) => {
    const l = leerBusqueda(texto, LARGO_SUFIJOS);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarOrden(l.t, l.p));
  };
  const lineas = () =>
    CODIGO_ORDEN.map((l) => ({
      texto: l.texto,
      activa:
        !r.espera() &&
        l.clave ===
          (paso().terminado ? "fin" : paso().colocados ? "ordena" : "ver"),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Sufijos" valor={String(n())} />
        <Dato nombre="En su sitio" valor={String(paso().colocados)} activa />
        <Dato nombre="Patrón" valor={paso().p} />
      </div>
      <svg
        role="img"
        aria-label={`Los ${n()} sufijos de ${paso().t}. Están en su sitio ${paso().colocados}.`}
        viewBox={`0 0 ${lienzo()} ${n() * FILA + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For each={Array.from({ length: n() }, (_, k) => k)}>
          {(inicio) => (
            <Sufijo
              t={() => paso().t}
              inicio={inicio}
              fila={() => filaDe(inicio)}
              x={X_ORDEN}
              celda={celda}
              tono={(k) =>
                empieza(inicio) && k < paso().p.length ? "foco" : undefined
              }
            />
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        El número de cada fila dice dónde empieza ese sufijo en el texto. En
        dorado, las letras de {paso().p}.
      </p>
      <CampoDatos
        etiqueta="Tu texto y tu patrón, separados por una coma"
        inicial="banana, ana"
        accion="Ordenar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "mississippi", texto: "mississippi, issi" },
          { nombre: "abracadabra", texto: "abracadabra, abra" },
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

const CODIGO_CONSULTA: {
  texto: string;
  fases?: readonly PasoConsulta["fase"][];
}[] = [
  { texto: "función primero(a, t, p, incluye):" },
  { texto: "    lo ← 0", fases: ["inicio"] },
  { texto: "    hi ← longitud(a)", fases: ["inicio"] },
  { texto: "    mientras lo < hi:", fases: ["primera", "segunda"] },
  { texto: "        mid ← ⌊(lo + hi) / 2⌋", fases: ["primera", "segunda"] },
  {
    texto: "        c ← primeras m letras en a[mid]",
    fases: ["primera", "segunda"],
  },
  {
    texto: "        si c < p, o c = p e incluye:",
    fases: ["primera", "segunda"],
  },
  { texto: "            lo ← mid + 1", fases: ["primera", "segunda"] },
  { texto: "        si no: hi ← mid", fases: ["primera", "segunda"] },
  { texto: "    devolver lo" },
  { texto: "# veces ← primero(…, sí) − primero(…, no)", fases: ["fin"] },
];

function Consulta() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoConsulta>(
    () => raiz,
    () => trazarConsulta("banana", "ana"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().t.length;
  const celda = createMemo(() =>
    Math.min(LETRA_MAX, (lienzo() - X_LETRAS - MARGEN_DERECHO) / n()),
  );
  const m = () => paso().p.length;
  const filaDe = (inicio: number) => paso().a.indexOf(inicio);
  const fuera = (fila: number) => fila < paso().lo || fila >= paso().hi;
  const tono = (inicio: number, k: number): TonoCasilla => {
    const fila = filaDe(inicio);
    if (k >= m()) return undefined;
    if (fila === paso().mid) return r.espera() ? "elegible" : "foco";
    return paso().fase === "fin" && !fuera(fila) ? "foco" : undefined;
  };
  const enviar = (texto: string) => {
    const l = leerBusqueda(texto, LARGO_SUFIJOS);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarConsulta(l.t, l.p));
  };
  const lineas = () =>
    CODIGO_CONSULTA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="lo" valor={String(paso().lo)} />
        <Dato nombre="hi" valor={String(paso().hi)} />
        <Dato nombre="mid" valor={paso().mid?.toString() ?? "—"} activa />
        <Dato nombre="Letras comparadas" valor={String(paso().letras)} />
      </div>
      <svg
        role="img"
        aria-label={`Los sufijos de ${paso().t} ordenados. Quedan en juego las posiciones de ${paso().lo} a ${paso().hi}.`}
        viewBox={`0 0 ${lienzo()} ${(n() + 1) * FILA + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For each={[...paso().a]}>
          {(inicio) => (
            <Sufijo
              t={() => paso().t}
              inicio={inicio}
              fila={() => filaDe(inicio)}
              x={X_LETRAS}
              celda={celda}
              tono={(k) => tono(inicio, k)}
              apagado={() => fuera(filaDe(inicio)) && paso().fase !== "inicio"}
            >
              <text
                x={X_POSICION}
                y={ALTO_LETRA / 2 + 5}
                text-anchor="end"
                class="fill-muted-foreground font-mono text-[13px]"
              >
                {filaDe(inicio)}
              </text>
            </Sufijo>
          )}
        </For>
        <Vuelo x={() => 0} y={() => yDe(paso().lo)}>
          <text
            x={0}
            y={ALTO_LETRA / 2 + 5}
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            lo
          </text>
        </Vuelo>
        <Vuelo x={() => 0} y={() => yDe(paso().hi)}>
          <text
            x={lienzo()}
            y={ALTO_LETRA / 2 + 5}
            text-anchor="end"
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            hi
          </text>
        </Vuelo>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada fila lleva su posición en el arreglo y, en negrita, su valor: dónde
        empieza ese sufijo en el texto.
      </p>
      <CampoDatos
        etiqueta="Tu texto y tu patrón, separados por una coma"
        inicial="banana, ana"
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "mississippi", texto: "mississippi, issi" },
          { nombre: "No aparece", texto: "banana, nab" },
          { nombre: "Solapes", texto: "aaaaaa, aa" },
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

const CODIGO_DOBLADO: {
  texto: string;
  fases?: readonly PasoDoblado["fase"][];
}[] = [
  { texto: "rango[i] ← t[i]", fases: ["inicio"] },
  { texto: "k ← 1", fases: ["inicio"] },
  { texto: "repetir:" },
  { texto: "    par(i) ← (rango[i], rango[i + k] o −1)", fases: ["pares"] },
  { texto: "    ordenar inicios según par(i)", fases: ["orden"] },
  { texto: "    rango[i] ← número de orden de su par", fases: ["rangos"] },
  { texto: "    k ← 2 × k" },
  { texto: "hasta que todos los rangos sean distintos", fases: ["fin"] },
];

const X_DOBLADO_INICIO = 18;
const X_DOBLADO_PAR = 24;
const X_DOBLADO_LETRAS = 84;

function Doblado() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoDoblado>(
    () => raiz,
    () => trazarDoblado("banana"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().t.length;
  const celda = createMemo(() =>
    Math.min(LETRA_MAX, (lienzo() - X_DOBLADO_LETRAS) / n()),
  );
  const filaDe = (inicio: number) => paso().filas.indexOf(inicio);
  const enviar = (texto: string) => {
    const l = leerPalabra(texto, 2, LARGO_SUFIJOS);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarDoblado(l.palabra));
  };
  const lineas = () =>
    CODIGO_DOBLADO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="k" valor={String(paso().k)} />
        <Dato
          nombre="Letras ya ordenadas"
          valor={String(paso().letras)}
          activa
        />
        <Dato
          nombre="Rangos distintos"
          valor={`${paso().distintos} de ${n()}`}
        />
      </div>
      <svg
        role="img"
        aria-label={`Los sufijos de ${paso().t}, ordenados por sus primeras ${paso().letras} letras.`}
        viewBox={`0 0 ${lienzo()} ${n() * FILA + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For each={Array.from({ length: n() }, (_, k) => k)}>
          {(inicio) => (
            <Sufijo
              t={() => paso().t}
              inicio={inicio}
              fila={() => filaDe(inicio)}
              x={X_DOBLADO_LETRAS}
              celda={celda}
              sinInicio
              tono={(k) => (k < paso().letras ? "elegible" : undefined)}
            >
              <text
                x={X_DOBLADO_INICIO}
                y={ALTO_LETRA / 2 + 5}
                text-anchor="end"
                class="fill-muted-foreground font-mono text-[13px]"
              >
                {inicio}
              </text>
              <text
                x={X_DOBLADO_PAR}
                y={ALTO_LETRA / 2 + 5}
                class="fill-foreground font-mono text-[13px] font-semibold"
              >
                {paso().pares?.[inicio] ?? paso().rangos[inicio]}
              </text>
            </Sufijo>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada fila lleva dónde empieza el sufijo, su rango o su par, y sus
        letras. Lo marcado es lo que ya está en orden.
      </p>
      <Show when={paso().fase === "fin"}>
        <p class="m-0 type-body font-semibold">
          Sin comparar sufijos letra por letra.
        </p>
      </Show>
      <CampoDatos
        etiqueta="Tu texto"
        inicial="banana"
        accion="Doblar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "aaaaaaaa", texto: "aaaaaaaa" },
          { nombre: "mississippi", texto: "mississippi" },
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

export default function EscenaSufijos(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Orden />}>
      <Match when={props.capitulo === "contar"}>
        <Consulta />
      </Match>
      <Match when={props.capitulo === "doblado"}>
        <Doblado />
      </Match>
    </Switch>
  );
}
