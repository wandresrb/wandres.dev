/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  cifra,
  comparacionesInsercion,
  lista,
  nodosDe,
  peorCaso,
  trazarEscala,
  trazarNiveles,
  trazarOrden,
  trazarPruebaOrden,
  type CondicionOrden,
  type FaseOrden,
  type FichaOrden,
  type NodoOrden,
  type PasoNiveles,
  type PasoOrden,
} from "@lib/study/escenas/merge-sort";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  | "arbol"
  | "ejemplo"
  | "prueba"
  | "niveles"
  | "entradas"
  | "escala"
  | "estable";

const CODIGO_ORDEN: { texto: string; fases?: readonly FaseOrden[] }[] = [
  { texto: "función merge_sort(a):" },
  { texto: "    si longitud(a) ≤ 1:", fases: ["base"] },
  { texto: "        devolver a", fases: ["base"] },
  { texto: "    mitad ← longitud(a) / 2  # división entera", fases: ["parte"] },
  { texto: "    izq ← merge_sort(a[0 .. mitad − 1])", fases: ["parte"] },
  {
    texto: "    der ← merge_sort(a[mitad .. longitud(a) − 1])",
    fases: ["parte"],
  },
  { texto: "    devolver mezclar(izq, der)", fases: ["mezcla"] },
];

const CODIGO_NIVELES: {
  texto: string;
  fases?: readonly PasoNiveles["fase"][];
}[] = [
  { texto: "para cada nivel, de abajo arriba:", fases: ["nivel"] },
  { texto: "    para cada mezcla del nivel:", fases: ["nivel"] },
  { texto: "        colocar sus valores una vez", fases: ["nivel"] },
  {
    texto: "costo = (trabajo por nivel) × (número de niveles)",
    fases: ["fin"],
  },
  { texto: "      = n × log₂ n", fases: ["fin"] },
];

const EJEMPLO = [38, 27, 43, 3, 9, 82, 10, 5];

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const leer = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 99, largoMin: 2, largoMax: 10 });

const ALTO_FICHA = 36;
const ALTO_CON_LETRA = 46;
const HUECO = 5;
const letra = (id: number) => String.fromCharCode(65 + id);

function usarGeometria(
  n: () => number,
  lienzo: () => number,
  salto: () => number,
  arriba: () => number,
) {
  return createMemo(() => {
    const largo = n();
    const todos = nodosDe(largo);
    const hondura = Math.max(...todos.map((t) => t.nivel)) + 1;
    const celda = Math.min(56, (lienzo() - HUECO * (largo - 1)) / largo);
    const xs = Array.from({ length: hondura }, (_, d) => {
      const cortes = new Set(
        todos.filter((t) => t.nivel <= d && t.lo > 0).map((t) => t.lo),
      );
      const ancho = largo * celda + cortes.size * HUECO;
      let x = (lienzo() - ancho) / 2;
      return Array.from({ length: largo }, (_, col) => {
        if (cortes.has(col)) x += HUECO;
        const propio = x;
        x += celda;
        return propio;
      });
    });
    const y = (nivel: number) => arriba() + nivel * salto();
    return { celda, xs, y, hondura, todos };
  });
}

type Geometria = ReturnType<ReturnType<typeof usarGeometria>>;

function Marco(props: {
  g: () => Geometria;
  nodo: NodoOrden;
  alto: number;
  foco: () => boolean;
}) {
  const g = props.g;
  const x = () => g().xs[props.nodo.nivel]![props.nodo.lo]! - 2;
  const ancho = () =>
    g().xs[props.nodo.nivel]![props.nodo.hi - 1]! + g().celda - x() + 2;
  return (
    <rect
      x={x()}
      y={g().y(props.nodo.nivel) - 3}
      width={ancho()}
      height={props.alto + 6}
      rx="9"
      stroke-width={props.foco() ? 2 : 1}
      stroke-dasharray={props.foco() ? undefined : "4 3"}
      class={[
        "transition-colors duration-200",
        props.foco() ? "fill-gold/10 stroke-gold" : "fill-none stroke-border",
      ]}
    />
  );
}

function Rama(props: { g: () => Geometria; nodo: NodoOrden; alto: number }) {
  const g = props.g;
  const centro = (n: NodoOrden) => {
    const xs = g().xs[n.nivel]!;
    return (xs[n.lo]! + xs[n.hi - 1]! + g().celda) / 2;
  };
  const padre = () =>
    g().todos.find((t) => t.id === props.nodo.padre) ?? props.nodo;
  return (
    <line
      x1={centro(padre())}
      y1={g().y(padre().nivel) + props.alto + 3}
      x2={centro(props.nodo)}
      y2={g().y(props.nodo.nivel) - 3}
      stroke-width="1"
      class="stroke-border"
    />
  );
}

function Pieza(props: {
  g: () => Geometria;
  ficha: () => FichaOrden;
  alto: number;
  letra?: string | undefined;
  foco: () => boolean;
}) {
  const g = props.g;
  return (
    <Vuelo
      x={() => g().xs[props.ficha().nivel]![props.ficha().col]!}
      y={() => g().y(props.ficha().nivel)}
    >
      <rect
        x={1}
        width={g().celda - 2}
        height={props.alto}
        rx="8"
        stroke-width="1.5"
        data-foco={props.foco() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={g().celda / 2}
        y={props.letra ? 15 : props.alto / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "fill-current font-mono font-semibold",
          g().celda < 36 ? "text-[13px]" : "text-[16px]",
        ]}
      >
        {props.ficha().valor}
      </text>
      <Show when={props.letra}>
        <text
          x={g().celda / 2}
          y={34}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          {props.letra}
        </text>
      </Show>
    </Vuelo>
  );
}

function Suma(props: {
  sumandos: () => readonly number[];
  total: () => number;
}) {
  return (
    <p class="m-0 min-h-6 font-mono text-sm text-muted-foreground">
      <Show when={props.sumandos().length > 0}>
        {props.sumandos().join(" + ")} ={" "}
        <span class="font-semibold text-foreground">{props.total()}</span>{" "}
        comparaciones
      </Show>
    </p>
  );
}

function CapituloArbol(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const estable = c === "estable";
  const inicial: Record<string, number[]> = {
    arbol: [5, 2, 9, 1, 7],
    ejemplo: EJEMPLO,
    prueba: EJEMPLO,
    estable: [3, 1, 3, 2, 1, 3],
  };
  const [error, setError] = createSignal("");
  const [condicion, setCondicion] = createSignal<CondicionOrden>("<");
  const trazar = (a: readonly number[], cond: CondicionOrden): PasoOrden[] => {
    if (c === "prueba") return trazarPruebaOrden(a);
    if (c === "ejemplo")
      return trazarOrden(a, { hojas: false, preguntarEn: [2, 3] });
    if (estable) return trazarOrden(a, { hojas: false, condicion: cond });
    return trazarOrden(a);
  };
  const [a, setA] = createSignal<readonly number[]>(inicial[c]!);
  const r = usarPasos(
    () => raiz,
    () => trazar(a(), "<"),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const alto = estable ? ALTO_CON_LETRA : ALTO_FICHA;
  const largo = () => paso().fichas.length;
  const ids = createMemo(() => [...Array(largo()).keys()]);
  const g = usarGeometria(
    largo,
    lienzo,
    () => alto + 30,
    () => 6,
  );
  const altoSvg = () => g().y(g().hondura - 1) + alto + 8;
  const fichaDe = (id: number) => () => paso().fichas[id]!;
  const enFoco = (id: number) => {
    const f = paso().fichas[id]!;
    const n = paso().foco;
    if (!n || paso().fase === "parte") return false;
    const nodo = paso().nodos.find((x) => x.id === n);
    return (
      !!nodo && f.nivel === nodo.nivel && f.col >= nodo.lo && f.col < nodo.hi
    );
  };

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
    r.cargar(trazar(l.valores, condicion()));
  };
  const elegir = (v: CondicionOrden) => {
    setCondicion(v);
    r.cargar(trazar(a(), v));
  };
  const lineas = () => {
    const propias = estable
      ? [
          ...CODIGO_ORDEN,
          { texto: "función mezclar(izq, der):  # solo cambia esta línea" },
          {
            texto:
              condicion() === "<"
                ? "    si der[j] < izq[i]:  # el empate es de izq"
                : "    si der[j] ≤ izq[i]:  # el empate es de der",
            fases: ["mezcla"] as FaseOrden[],
          },
        ]
      : CODIGO_ORDEN;
    return propias.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  };
  const parte = () =>
    ["Caso base", "Paso", "Terminación", "Las tres juntas"][r.i()] ?? "";
  const veredicto = () => {
    if (!estable || paso().fase !== "fin") return undefined;
    return paso().cruces === 0
      ? "Con la misma fecha, los pedidos siguen en orden de cliente."
      : `La fecha quedó en orden, pero ${paso().cruces === 1 ? "un par de pedidos con la misma fecha se cruzó" : `${paso().cruces} pares de pedidos con la misma fecha se cruzaron`}.`;
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Show when={estable}>
        <div class="flex flex-wrap items-center gap-2">
          <span class="type-caption text-muted-foreground">Condición:</span>
          <button
            type="button"
            aria-pressed={condicion() === "<" ? "true" : "false"}
            class={condicion() === "<" ? PRINCIPAL : BOTON}
            onClick={() => elegir("<")}
          >
            der[j] &lt; izq[i]
          </button>
          <button
            type="button"
            aria-pressed={condicion() === "≤" ? "true" : "false"}
            class={condicion() === "≤" ? PRINCIPAL : BOTON}
            onClick={() => elegir("≤")}
          >
            der[j] ≤ izq[i]
          </button>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Show when={c === "prueba"}>
          <Dato nombre="Parte de la prueba" valor={parte()} activa />
        </Show>
        <Dato
          nombre="Mezclas"
          valor={`${paso().sumandos.length} de ${largo() - 1}`}
          activa={paso().fase === "mezcla"}
        />
        <Show
          when={estable}
          fallback={
            <Dato
              nombre="Comparaciones"
              valor={String(paso().comparaciones)}
              activa={paso().fase === "mezcla"}
            />
          }
        >
          <Dato nombre="Empates" valor={String(paso().empates)} />
          <Dato
            nombre="Pares cruzados"
            valor={String(paso().cruces)}
            activa={paso().cruces > 0}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Árbol de llamadas de merge sort sobre ${lista(a())}. ${paso().sumandos.length} mezclas hechas.`}
        viewBox={`0 0 ${lienzo()} ${altoSvg()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={paso().nodos.filter((n) => n.padre)}>
          {(n) => <Rama g={g} nodo={n} alto={alto} />}
        </For>
        <For each={paso().nodos}>
          {(n) => (
            <Marco
              g={g}
              nodo={n}
              alto={alto}
              foco={() => paso().foco === n.id}
            />
          )}
        </For>
        <For each={ids()}>
          {(id) => (
            <Pieza
              g={g}
              ficha={fichaDe(id)}
              alto={alto}
              letra={estable ? letra(id) : undefined}
              foco={() => enFoco(id)}
            />
          )}
        </For>
      </svg>

      <Show
        when={estable}
        fallback={
          <Suma
            sumandos={() => paso().sumandos}
            total={() => paso().comparaciones}
          />
        }
      >
        <p class="m-0 type-caption text-muted-foreground">
          Cada pieza es un pedido: arriba su fecha y abajo su cliente. Entran en
          orden de cliente, de A en adelante.
        </p>
      </Show>

      <CampoDatos
        etiqueta={estable ? "Tus fechas" : "Tu array"}
        inicial={inicial[c]!.join(", ")}
        accion="Ordenar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          estable
            ? [
                { nombre: "Dos fechas", texto: "2, 1, 2, 1, 2, 1" },
                { nombre: "Sin empates", texto: "4, 1, 3, 2" },
              ]
            : [
                { nombre: "Longitud impar", texto: "9, 4, 7, 1, 8, 2, 6" },
                { nombre: "Con repetidos", texto: "4, 1, 4, 1, 4, 1" },
                { nombre: "Dos valores", texto: "8, 3" },
              ]
        }
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={veredicto()}>
          <p class="m-0 type-body font-semibold">{veredicto()}</p>
        </Show>
      </Lateral>
    </div>
  );
}

interface EntradaFija {
  nombre: string;
  a: number[];
}

const ENTRADAS: EntradaFija[] = [
  { nombre: "Ya ordenada", a: [1, 2, 3, 4, 5, 6, 7, 8] },
  { nombre: "Al revés", a: [8, 7, 6, 5, 4, 3, 2, 1] },
  { nombre: "El ejemplo", a: EJEMPLO },
  { nombre: "Peor caso", a: peorCaso(8).map((v) => v + 1) },
];

function CapituloNiveles(props: { conEntradas: boolean }) {
  let raiz: HTMLDivElement | undefined;
  const conEntradas = props.conEntradas;
  const [error, setError] = createSignal("");
  const [a, setA] = createSignal<readonly number[]>(
    conEntradas ? ENTRADAS[0]!.a : EJEMPLO,
  );
  const [elegida, setElegida] = createSignal(ENTRADAS[0]!.nombre);
  const trazar = (v: readonly number[]) => trazarNiveles(v, !conEntradas);
  const r = usarPasos(
    () => raiz,
    () => trazar(a()),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const largo = () => paso().fichas.length;
  const ids = createMemo(() => [...Array(largo()).keys()]);
  const g = usarGeometria(
    largo,
    lienzo,
    () => ALTO_FICHA + 34,
    () => 24,
  );
  const altoSvg = () => g().y(g().hondura - 1) + ALTO_FICHA + 8;
  const fila = (nivel: number) => paso().filas.find((f) => f.nivel === nivel);
  const total = () => paso().filas.reduce((s, f) => s + f.comparaciones, 0);
  const colocados = () => paso().filas.reduce((s, f) => s + f.colocados, 0);

  const cargar = (v: readonly number[]) => {
    setA(v);
    r.cargar(trazar(v));
  };
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setElegida("");
    cargar(l.valores);
  };
  const lineas = () =>
    CODIGO_NIVELES.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Show when={conEntradas}>
        <div
          role="group"
          aria-label="La entrada que se ordena"
          class="flex flex-wrap gap-2"
        >
          <For each={ENTRADAS}>
            {(e) => (
              <button
                type="button"
                aria-pressed={elegida() === e.nombre ? "true" : "false"}
                data-activa={elegida() === e.nombre ? "" : undefined}
                class="escena-estacion min-h-11 flex-1 rounded-2xl px-3 py-2 text-sm whitespace-nowrap focus-ring"
                onClick={() => {
                  setError("");
                  setElegida(e.nombre);
                  cargar(e.a);
                }}
              >
                {e.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Niveles contados" valor={String(paso().filas.length)} />
        <Dato
          nombre="Valores colocados"
          valor={String(colocados())}
          activa={paso().fase === "nivel"}
        />
        <Dato nombre="Comparaciones" valor={String(total())} />
        <Show when={conEntradas}>
          <Dato
            nombre="Inserción, misma entrada"
            valor={String(comparacionesInsercion(a()))}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Merge sort por niveles sobre ${lista(a())}: ${paso().filas.length} niveles contados y ${total()} comparaciones.`}
        viewBox={`0 0 ${lienzo()} ${altoSvg()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={[...Array(g().hondura).keys()]}>
          {(nivel) => (
            <Show when={fila(nivel)} keyed>
              {(f) => (
                <text
                  x={0}
                  y={g().y(nivel) - 10}
                  class="fill-muted-foreground text-[12.5px]"
                >
                  {`${f.colocados} colocados, ${f.comparaciones} ${f.comparaciones === 1 ? "comparación" : "comparaciones"}`}
                </text>
              )}
            </Show>
          )}
        </For>
        <For each={g().todos}>
          {(n) => (
            <Marco
              g={g}
              nodo={n}
              alto={ALTO_FICHA}
              foco={() => paso().nivel === n.nivel && n.hi - n.lo > 1}
            />
          )}
        </For>
        <For each={ids()}>
          {(id) => (
            <Pieza
              g={g}
              ficha={() => paso().fichas[id]!}
              alto={ALTO_FICHA}
              foco={() => false}
            />
          )}
        </For>
      </svg>

      <CampoDatos
        etiqueta="Tu array"
        inicial={a().join(", ")}
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "6 valores", texto: "6, 2, 5, 1, 4, 3" },
          { nombre: "Longitud impar", texto: "9, 4, 7, 1, 8" },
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

const ETIQUETA = 78;
const ALTO_ESCALA = 300;

function CapituloEscala() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarEscala(1000),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const util = () => lienzo() - ETIQUETA - 4;
  const fila = () => Math.min(24, ALTO_ESCALA / paso().niveles);
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 8,
      max: 1000000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarEscala(l.valores[0]!));
  };
  const lineas = () =>
    CODIGO_NIVELES.map((l, k) => ({
      texto: l.texto,
      activa: !r.espera() && k > 2 === (r.i() === r.pasos().length - 1),
    }));
  const tramos = (d: number) => {
    const propios = paso().tramos[d];
    const y = d * fila() + 2;
    const alto = fila() - 4;
    const ultima = d === paso().filas.length - 1;
    const tono = ultima ? "fill-gold/70" : "fill-gold/30";
    if (!propios)
      return (
        <rect
          x={ETIQUETA}
          y={y}
          width={util()}
          height={alto}
          rx="3"
          class={tono}
        />
      );
    let acumulado = 0;
    return propios.map((v) => {
      const x = ETIQUETA + (util() * acumulado) / paso().n;
      acumulado += v;
      return (
        <rect
          x={x}
          y={y}
          width={Math.max(1, (util() * v) / paso().n - 1.5)}
          height={alto}
          rx="3"
          class={tono}
        />
      );
    });
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={cifra(paso().n)} />
        <Dato
          nombre="Niveles"
          valor={`${paso().filas.length} de ${paso().niveles}`}
          activa
        />
        <Dato nombre="Comparaciones" valor={cifra(paso().comparaciones)} />
        <Dato
          nombre="n × log₂ n"
          valor={cifra(Math.round(paso().n * Math.log2(paso().n)))}
        />
      </div>
      <svg
        role="img"
        aria-label={`Con n = ${cifra(paso().n)} hay ${paso().niveles} niveles, y cada uno mide casi n de ancho.`}
        viewBox={`0 0 ${lienzo()} ${paso().niveles * fila() + 4}`}
        class="h-auto w-full text-foreground"
      >
        <For each={[...paso().filas]}>
          {(f) => (
            <g>
              <text
                x={ETIQUETA - 8}
                y={f.nivel * fila() + fila() / 2}
                text-anchor="end"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[12.5px] font-semibold"
              >
                {cifra(f.colocados)}
              </text>
              {tramos(f.nivel)}
            </g>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada barra es un nivel y su número, los valores que coloca. Crece hacia
        abajo: lo ancho es n, lo alto es log₂ n.
      </p>
      <CampoDatos
        etiqueta="Tu n"
        inicial="1000"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "16", texto: "16" },
          { nombre: "100 000", texto: "100000" },
          { nombre: "Un millón", texto: "1000000" },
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

export default function EscenaMitades(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<CapituloArbol capitulo={props.capitulo} />}>
      <Match when={props.capitulo === "niveles"}>
        <CapituloNiveles conEntradas={false} />
      </Match>
      <Match when={props.capitulo === "entradas"}>
        <CapituloNiveles conEntradas />
      </Match>
      <Match when={props.capitulo === "escala"}>
        <CapituloEscala />
      </Match>
    </Switch>
  );
}
