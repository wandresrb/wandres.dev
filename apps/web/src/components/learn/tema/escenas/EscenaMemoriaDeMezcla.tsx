/** @jsxImportSource @solidjs/web */
import { For, Show, createUniqueId } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  leerListas,
  lista,
  trazarAuxiliar,
  trazarEncima,
  trazarLista,
  type Colocado,
  type PasoAuxiliar,
  type PasoEncima,
  type PasoLista,
} from "@lib/study/escenas/merge-sort";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "encima" | "auxiliar" | "lista";

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const ALTO_CELDA = 46;
const INICIAL = "2 5 6; 1 3 4";
const EJEMPLOS = [
  { nombre: "Largos distintos", texto: "4 8; 1 2 6 9" },
  { nombre: "Ya seguidas", texto: "1 2 3; 4 5 6" },
];

const CODIGO_ENCIMA: {
  texto: string;
  fases?: readonly PasoEncima["fase"][];
}[] = [
  { texto: "función mezclar_encima(a, mitad):" },
  { texto: "    i ← 0", fases: ["inicio"] },
  { texto: "    j ← mitad", fases: ["inicio"] },
  { texto: "    k ← 0", fases: ["inicio"] },
  { texto: "    mientras i < mitad y j < longitud(a):", fases: ["compara"] },
  { texto: "        si a[j] < a[i]:", fases: ["compara"] },
  { texto: "            a[k] ← a[j]  # pisa lo que había", fases: ["escribe"] },
  { texto: "        si no:" },
  { texto: "            a[k] ← a[i]  # pisa lo que había", fases: ["escribe"] },
  { texto: "        k ← k + 1", fases: ["escribe"] },
  { texto: "    copiar lo que quede" },
  { texto: "    devolver a", fases: ["fin"] },
];

const CODIGO_AUXILIAR: {
  texto: string;
  fases?: readonly PasoAuxiliar["fase"][];
}[] = [
  { texto: "función mezclar(a, mitad, aux):" },
  { texto: "    i ← 0", fases: ["inicio"] },
  { texto: "    j ← mitad", fases: ["inicio"] },
  { texto: "    k ← 0", fases: ["inicio"] },
  { texto: "    mientras i < mitad y j < longitud(a):", fases: ["compara"] },
  {
    texto: "        si a[j] < a[i]: aux[k] ← a[j]",
    fases: ["compara", "toma"],
  },
  { texto: "        si no: aux[k] ← a[i]", fases: ["compara", "toma"] },
  { texto: "        k ← k + 1", fases: ["toma"] },
  { texto: "    copiar lo que quede a aux", fases: ["resto"] },
  { texto: "    copiar aux sobre a", fases: ["vuelve"] },
];

const CODIGO_LISTA: { texto: string; fases?: readonly PasoLista["fase"][] }[] =
  [
    { texto: "función mezclar_listas(p, q):" },
    { texto: "    r ← nodo vacío", fases: ["inicio"] },
    { texto: "    cola ← r", fases: ["inicio"] },
    { texto: "    mientras p ≠ nada y q ≠ nada:", fases: ["compara"] },
    { texto: "        si q.valor < p.valor:", fases: ["compara"] },
    { texto: "            cola.sig ← q; q ← q.sig", fases: ["enlaza"] },
    { texto: "        si no:" },
    { texto: "            cola.sig ← p; p ← p.sig", fases: ["enlaza"] },
    { texto: "        cola ← cola.sig", fases: ["enlaza"] },
    { texto: "    cola.sig ← el que no sea nada", fases: ["resto"] },
    { texto: "    devolver r.sig", fases: ["fin"] },
  ];

function usarListas(
  total: number,
  cargar: (izq: number[], der: number[]) => void,
) {
  const [error, setError] = createSignal("");
  const enviar = (texto: string) => {
    const l = leerListas(texto, { total });
    if (!l.ok) return setError(l.error);
    setError("");
    cargar(l.izq, l.der);
  };
  return { error, enviar };
}

function Dedo(props: {
  nombre: string;
  x: () => number;
  y: () => number;
  arriba?: boolean;
}) {
  return (
    <Vuelo x={props.x} y={props.y}>
      <path
        d={props.arriba ? "M0 6 L6 -4 L-6 -4 Z" : "M0 -6 L6 4 L-6 4 Z"}
        class="fill-gold"
      />
      <text
        y={props.arriba ? -9 : 19}
        text-anchor="middle"
        class="fill-foreground font-mono text-[13px] font-semibold"
      >
        {props.nombre}
      </text>
    </Vuelo>
  );
}

function CapituloEncima() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarEncima([2, 5, 6], [1, 3, 4]),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const largo = () => paso().a.length;
  const celda = () => Math.min(58, lienzo() / largo());
  const x0 = () => (lienzo() - celda() * largo()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const FILA = 34;
  const bajo = FILA + ALTO_CELDA;
  const bandeja = bajo + 74;
  const { error, enviar } = usarListas(10, (izq, der) =>
    r.cargar(trazarEncima(izq, der)),
  );
  const lineas = () =>
    CODIGO_ENCIMA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const sitio = () =>
    Math.min(48, (lienzo() - 4) / Math.max(1, paso().perdidos.length));
  const leido = (k: number) =>
    paso().fase === "compara" && (k === paso().i || k === paso().j);
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="k, donde escribe" valor={String(paso().k)} />
        <Dato nombre="i" valor={String(paso().i)} />
        <Dato nombre="j" valor={String(paso().j)} />
        <Dato
          nombre="Valores perdidos"
          valor={String(paso().perdidos.length)}
          activa={paso().perdidos.length > 0}
        />
      </div>
      <svg
        role="img"
        aria-label={`El array vale ${lista(paso().a)}. Perdidos: ${paso().perdidos.join(", ") || "ninguno"}.`}
        viewBox={`0 0 ${lienzo()} ${bandeja + 56}`}
        class="h-auto w-full text-foreground"
      >
        <For each={[...paso().a.keys()]}>
          {(k) => (
            <g>
              <rect
                x={xDe(k) + 2}
                y={FILA}
                width={celda() - 4}
                height={ALTO_CELDA}
                rx="10"
                stroke-width="1.5"
                data-foco={paso().escrita === k ? "" : undefined}
                data-elegible={leido(k) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={xDe(k) + celda() / 2}
                y={FILA + ALTO_CELDA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[16px] font-semibold"
              >
                {paso().a[k]}
              </text>
            </g>
          )}
        </For>
        <line
          x1={xDe(paso().mitad)}
          x2={xDe(paso().mitad)}
          y1={FILA - 6}
          y2={bajo + 6}
          stroke-width="1"
          stroke-dasharray="4 3"
          class="stroke-muted-foreground"
        />
        <Dedo
          nombre="k"
          arriba
          x={() => xDe(Math.min(paso().k, largo() - 1)) + celda() / 2}
          y={() => FILA - 10}
        />
        <Show when={paso().i < paso().mitad}>
          <Dedo
            nombre="i"
            x={() => xDe(paso().i) + celda() / 2}
            y={() => bajo + 12}
          />
        </Show>
        <Show when={paso().j < largo()}>
          <Dedo
            nombre="j"
            x={() => xDe(paso().j) + celda() / 2}
            y={() => bajo + 12}
          />
        </Show>
        <text
          x={x0() + 2}
          y={bandeja - 8}
          class="fill-muted-foreground text-[13px]"
        >
          Valores que ya no están en ninguna casilla
        </text>
        <For each={[...paso().perdidos]}>
          {(v, k) => (
            <g transform={`translate(${x0() + 2 + k() * sitio()} ${bandeja})`}>
              <rect
                width={sitio() - 6}
                height={38}
                rx="8"
                stroke-width="1.5"
                class="fill-destructive/10 stroke-destructive"
              />
              <text
                x={(sitio() - 6) / 2}
                y={19}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[15px] font-semibold"
              >
                {v}
              </text>
              <line
                x1={6}
                x2={sitio() - 12}
                y1={30}
                y2={8}
                stroke-width="1.5"
                class="stroke-destructive"
              />
            </g>
          )}
        </For>
      </svg>
      <CampoDatos
        etiqueta="Tus dos listas, separadas por punto y coma"
        inicial={INICIAL}
        accion="Mezclar encima"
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

function CapituloAuxiliar() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoAuxiliar>(
    () => raiz,
    () => trazarAuxiliar([2, 5, 6], [1, 3, 4]),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const izq = () => paso().izq;
  const der = () => paso().der;
  const n = () => izq().length + der().length;
  const celda = () => Math.min(58, lienzo() / n());
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const FILA_A = 22;
  const FILA_AUX = FILA_A + ALTO_CELDA + 62;
  const { error, enviar } = usarListas(10, (i, d) =>
    r.cargar(trazarAuxiliar(i, d)),
  );
  const fichas = createMemo(() => {
    const a = izq();
    const b = der();
    return [
      ...a.map((valor, k): Colocado => ({ lado: "izq", k, valor })),
      ...b.map((valor, k): Colocado => ({ lado: "der", k, valor })),
    ];
  });
  const puesto = (f: Colocado) =>
    paso().r.findIndex((c) => c.lado === f.lado && c.k === f.k);
  const origen = (f: Colocado) => (f.lado === "izq" ? f.k : izq().length + f.k);
  const lugar = (f: Colocado) => {
    const donde = puesto(f);
    if (donde < 0) return { x: x0() + origen(f) * celda(), y: FILA_A };
    return {
      x: x0() + donde * celda(),
      y: paso().fase === "vuelve" ? FILA_A : FILA_AUX,
    };
  };
  const frente = (f: Colocado) =>
    paso().fase === "compara" &&
    ((f.lado === "izq" && f.k === paso().i) ||
      (f.lado === "der" && f.k === paso().j));
  const lineas = () =>
    CODIGO_AUXILIAR.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Celdas extra" valor={String(n())} />
        <Dato
          nombre="Escrituras"
          valor={String(paso().escrituras)}
          activa={paso().fase === "toma" || paso().fase === "vuelve"}
        />
        <Dato nombre="Comparaciones" valor={String(paso().comparaciones)} />
        <Dato nombre="Valores perdidos" valor="0" />
      </div>
      <svg
        role="img"
        aria-label={`En aux hay ${lista(paso().r.map((c) => c.valor))}.`}
        viewBox={`0 0 ${lienzo()} ${FILA_AUX + ALTO_CELDA + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For
          each={[
            { nombre: "a", y: FILA_A },
            { nombre: "aux", y: FILA_AUX },
          ]}
        >
          {(f) => (
            <g>
              <text
                x={x0() + 2}
                y={f.y - 8}
                class="fill-muted-foreground font-mono text-[13px]"
              >
                {f.nombre}
              </text>
              <For each={[...Array(n()).keys()]}>
                {(k) => (
                  <rect
                    x={x0() + k * celda() + 2}
                    y={f.y}
                    width={celda() - 4}
                    height={ALTO_CELDA}
                    rx="10"
                    stroke-width="1"
                    stroke-dasharray="4 3"
                    class="fill-none stroke-border"
                  />
                )}
              </For>
            </g>
          )}
        </For>
        <line
          x1={x0() + izq().length * celda()}
          x2={x0() + izq().length * celda()}
          y1={FILA_A - 6}
          y2={FILA_A + ALTO_CELDA + 6}
          stroke-width="1"
          stroke-dasharray="4 3"
          class="stroke-muted-foreground"
        />
        <For each={fichas()}>
          {(f) => (
            <Vuelo x={() => lugar(f).x} y={() => lugar(f).y}>
              <rect
                x={2}
                width={celda() - 4}
                height={ALTO_CELDA}
                rx="10"
                stroke-width="1.5"
                data-foco={frente(f) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={celda() / 2}
                y={ALTO_CELDA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[16px] font-semibold"
              >
                {f.valor}
              </text>
            </Vuelo>
          )}
        </For>
      </svg>
      <CampoDatos
        etiqueta="Tus dos listas, separadas por punto y coma"
        inicial={INICIAL}
        accion="Mezclar"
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

const NODO_ALTO = 42;
const FILA_1 = 18;
const FILA_2 = 136;

function CapituloLista() {
  let raiz: HTMLDivElement | undefined;
  const flecha = createUniqueId();
  const flechaOro = createUniqueId();
  const r = usarPasos(
    () => raiz,
    () => trazarLista([2, 5, 6], [1, 3, 4]),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const { error, enviar } = usarListas(8, (izq, der) =>
    r.cargar(trazarLista(izq, der)),
  );
  const columnas = () => Math.max(...paso().nodos.map((n) => n.col + 1)) + 1;
  const salto = () => lienzo() / columnas();
  const anchoNodo = () => Math.min(54, salto() - 18);
  const xDe = (col: number) => salto() * (col + 1) + 6;
  const yDe = (fila: 0 | 1) => (fila === 0 ? FILA_1 : FILA_2);
  const yCabeza = (FILA_1 + FILA_2) / 2;

  const enResultado = createMemo(() => {
    const p = paso();
    const dentro = new Set<number>();
    for (let n = p.cabeza; n !== null && !dentro.has(n); n = p.sig[n] ?? null)
      dentro.add(n);
    return dentro;
  });
  const enlaces = () => {
    const p = paso();
    return p.nodos
      .filter((n) => p.sig[n.id] !== null)
      .map((n) => {
        const b = p.nodos[p.sig[n.id]!]!;
        const oro = enResultado().has(n.id);
        const x1 = xDe(n.col);
        const y1 = yDe(n.fila);
        const x2 = xDe(b.col);
        const y2 = yDe(b.fila);
        const w = anchoNodo();
        return n.fila === b.fila
          ? {
              id: n.id,
              oro,
              d: `M${x1 + w} ${y1 + NODO_ALTO / 2} L${x2 - 4} ${y2 + NODO_ALTO / 2}`,
            }
          : {
              id: n.id,
              oro,
              d:
                n.fila === 0
                  ? `M${x1 + w / 2} ${y1 + NODO_ALTO} L${x2 + w / 2} ${y2 - 5}`
                  : `M${x1 + w / 2} ${y1} L${x2 + w / 2} ${y2 + NODO_ALTO + 5}`,
            };
      });
  };
  const cabeza = () => {
    const c = paso().cabeza;
    if (c === null) return undefined;
    const b = paso().nodos[c]!;
    return `M34 ${yCabeza} L${xDe(b.col) - 4} ${yDe(b.fila) + NODO_ALTO / 2}`;
  };
  const lineas = () =>
    CODIGO_LISTA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Celdas nuevas" valor="0" activa />
        <Dato
          nombre="Enlaces cambiados"
          valor={String(paso().cambios)}
          activa={paso().fase === "enlaza"}
        />
        <Dato nombre="Comparaciones" valor={String(paso().comparaciones)} />
      </div>
      <svg
        role="img"
        aria-label={`Dos listas enlazadas. Ya enlazados en el resultado: ${enResultado().size} nodos.`}
        viewBox={`0 0 ${lienzo()} ${FILA_2 + NODO_ALTO + 10}`}
        class="h-auto w-full text-foreground"
      >
        <defs>
          <marker
            id={flecha}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 Z" class="fill-muted-foreground" />
          </marker>
          <marker
            id={flechaOro}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 Z" class="fill-gold" />
          </marker>
        </defs>
        <rect
          y={yCabeza - 17}
          width={34}
          height={34}
          rx="8"
          stroke-width="1.5"
          class="fill-none stroke-gold"
        />
        <text
          x={17}
          y={yCabeza}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-foreground font-mono text-[14px] font-semibold"
        >
          r
        </text>
        <Show when={cabeza()} keyed>
          {(d) => (
            <path
              d={d}
              fill="none"
              stroke-width="2"
              marker-end={`url(#${flechaOro})`}
              class="stroke-gold"
            />
          )}
        </Show>
        <For each={enlaces()}>
          {(e) => (
            <path
              d={e.d}
              fill="none"
              stroke-width={e.oro ? 2 : 1.5}
              marker-end={`url(#${e.oro ? flechaOro : flecha})`}
              class={e.oro ? "stroke-gold" : "stroke-muted-foreground"}
            />
          )}
        </For>
        <For each={paso().nodos}>
          {(n) => (
            <g>
              <rect
                x={xDe(n.col)}
                y={yDe(n.fila)}
                width={anchoNodo()}
                height={NODO_ALTO}
                rx="10"
                stroke-width="1.5"
                data-foco={
                  paso().fase === "compara" &&
                  (paso().p === n.id || paso().q === n.id)
                    ? ""
                    : undefined
                }
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={xDe(n.col) + anchoNodo() / 2}
                y={yDe(n.fila) + NODO_ALTO / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[16px] font-semibold"
              >
                {n.valor}
              </text>
            </g>
          )}
        </For>
      </svg>
      <CampoDatos
        etiqueta="Tus dos listas, separadas por punto y coma"
        inicial={INICIAL}
        accion="Enlazar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Largos distintos", texto: "4 8; 1 2 6" },
          { nombre: "Ya seguidas", texto: "1 2 3; 4 5 6" },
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

export default function EscenaMemoriaDeMezcla(props: { capitulo: Capitulo }) {
  const capitulos = {
    encima: CapituloEncima,
    auxiliar: CapituloAuxiliar,
    lista: CapituloLista,
  };
  const Capitulo = capitulos[props.capitulo];
  return <Capitulo />;
}
