/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import {
  leerPalabras,
  palindromoDosFilas,
  rellenarCelda,
  resolverPalindromo,
  trazarPalindromo,
  type LecturaMatriz,
  type Matriz,
  type OrdenFilas,
  type PasoMatriz,
  type Valor,
} from "@lib/study/escenas/programacion-dinamica";
import { DISCRETO, Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  usarAncho,
  usarPasos,
  usarSinPasos,
  Vuelo,
} from "./alg-pasos";
import { Selector } from "./rec-partes";

export type Capitulo = "subiendo" | "bajando" | "libre" | "memoria";

const CODIGO: { texto: string; clave?: string }[] = [
  { texto: "función palíndromo(s):" },
  { texto: "    para i desde n − 1 hasta 0, bajando:" },
  { texto: "        t[i][i] ← 1", clave: "base" },
  { texto: "        para j desde i + 1 hasta n − 1:" },
  { texto: "            si s[i] = s[j]:" },
  { texto: "                t[i][j] ← 2 + t[i + 1][j − 1]", clave: "iguales" },
  { texto: "            si no:" },
  {
    texto: "                t[i][j] ← mayor(t[i + 1][j], t[i][j − 1])",
    clave: "distintas",
  },
  { texto: "    devolver t[0][n − 1]", clave: "fin" },
];

const MARGEN = 30;
const ARRIBA = 40;

const usarGeometria = (
  raiz: () => HTMLElement | undefined,
  largo: () => number,
) => {
  const ancho = usarAncho(raiz);
  const lienzo = () => ancho() - 40;
  const lado = () => Math.min(64, (lienzo() - MARGEN) / largo());
  const x0 = () => MARGEN + (lienzo() - MARGEN - lado() * largo()) / 2;
  return {
    lienzo,
    lado,
    alto: () => ARRIBA + lado() * largo() + 4,
    cx: (j: number) => x0() + (j + 0.5) * lado(),
    cy: (i: number) => ARRIBA + (i + 0.5) * lado(),
  };
};

type Geo = ReturnType<typeof usarGeometria>;

function Rejilla(props: {
  s: () => string;
  t: () => Matriz;
  geo: Geo;
  celda?: () => readonly [number, number] | undefined;
  lecturas?: () => readonly LecturaMatriz[];
  mala: (i: number, j: number) => boolean;
  apagada?: (i: number) => boolean;
  alElegir?: (i: number, j: number) => void;
  etiqueta: string;
}) {
  const g = props.geo;
  const n = () => props.s().length;
  const ejes = createMemo(() => Array.from({ length: n() }, (_, k) => k));
  const pares = createMemo(() =>
    ejes().flatMap((i) =>
      ejes()
        .filter((j) => j >= i)
        .map((j) => [i, j] as const),
    ),
  );
  const leida = (i: number, j: number) =>
    props.lecturas?.().find((l) => l.i === i && l.j === j);
  const actual = () => props.celda?.();
  return (
    <svg
      role={props.alElegir ? "group" : "img"}
      aria-label={props.etiqueta}
      viewBox={`0 0 ${g.lienzo()} ${g.alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={ejes()}>
        {(k) => (
          <g>
            <text
              x={g.cx(k)}
              y={14}
              text-anchor="middle"
              class="fill-foreground font-mono text-[15px] font-semibold"
            >
              {props.s()[k]}
            </text>
            <text
              x={g.cx(k)}
              y={30}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k}
            </text>
            <text
              x={MARGEN - 8}
              y={g.cy(k)}
              text-anchor="end"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k}
            </text>
          </g>
        )}
      </For>
      <For each={pares()}>
        {([i, j]) => {
          const valor = () => props.t()[i]?.[j];
          const lectura = () => leida(i, j);
          const mal = () => props.mala(i, j);
          const elegir = () => props.alElegir?.(i, j);
          const apagada = () => props.apagada?.(i) ?? false;
          const clic = Boolean(props.alElegir);
          return (
            <g
              role={clic ? "button" : undefined}
              tabindex={clic ? 0 : undefined}
              aria-label={
                clic
                  ? `Casilla t[${i}][${j}], ${valor() === undefined ? "vacía" : `vale ${valor()}`}`
                  : undefined
              }
              onClick={elegir}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  elegir();
                }
              }}
              class={[
                clic ? "cursor-pointer focus-ring" : "",
                apagada() ? "opacity-30" : "",
                "transition-opacity duration-300",
              ]}
            >
              <rect
                x={g.cx(j) - g.lado() / 2 + 2}
                y={g.cy(i) - g.lado() / 2 + 2}
                width={g.lado() - 4}
                height={g.lado() - 4}
                rx="8"
                stroke-width="1.5"
                data-elegible={lectura() ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <Show when={lectura()?.vacia || mal()}>
                <rect
                  x={g.cx(j) - g.lado() / 2 + 2}
                  y={g.cy(i) - g.lado() / 2 + 2}
                  width={g.lado() - 4}
                  height={g.lado() - 4}
                  rx="8"
                  stroke-width="2"
                  stroke-dasharray="4 3"
                  class="fill-destructive/15 stroke-destructive"
                />
              </Show>
              <text
                x={g.cx(j)}
                y={g.cy(i)}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[18px] font-semibold"
              >
                {valor() === undefined
                  ? lectura()?.vacia
                    ? "0?"
                    : ""
                  : `${valor()}${mal() ? "!" : ""}`}
              </text>
            </g>
          );
        }}
      </For>
      <For each={actual() ? (props.lecturas?.() ?? []) : []}>
        {(l) => (
          <line
            x1={g.cx(l.j)}
            y1={g.cy(l.i)}
            x2={g.cx(actual()?.[1] ?? 0)}
            y2={g.cy(actual()?.[0] ?? 0)}
            stroke-width="2"
            class="stroke-gold"
          />
        )}
      </For>
      <Show when={actual()}>
        <Vuelo
          x={() => g.cx(actual()?.[1] ?? 0) - g.lado() / 2 + 2}
          y={() => g.cy(actual()?.[0] ?? 0) - g.lado() / 2 + 2}
        >
          <rect
            width={g.lado() - 4}
            height={g.lado() - 4}
            rx="8"
            stroke-width="2.5"
            class="fill-none stroke-gold"
          />
        </Vuelo>
      </Show>
    </svg>
  );
}

function Recorrido(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const [s, setS] = createSignal("bcab");
  const [orden, setOrden] = createSignal<OrdenFilas>(
    props.capitulo === "subiendo" ? "sube" : "baja",
  );
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoMatriz>(
    () => raiz,
    () => trazarPalindromo(s(), orden()),
  );
  const geo = usarGeometria(
    () => raiz,
    () => s().length,
  );
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const real = createMemo(() => resolverPalindromo(s()));
  const memoria = props.capitulo === "memoria";
  const n = () => s().length;
  const iActual = () => paso().celda?.[0] ?? 0;
  const enviar = (t: string) => {
    const l = leerPalabras(t, 1);
    if (!l.ok) return setError(l.error);
    setError("");
    setS(l.palabras[0]!);
    r.cargar(trazarPalindromo(l.palabras[0]!, orden()));
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !oculto() && l.clave === paso().linea,
    }));
  const fin = () => paso().linea === "fin";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Casilla"
          valor={
            paso().celda ? `t[${paso().celda![0]}][${paso().celda![1]}]` : "·"
          }
        />
        <Show
          when={memoria}
          fallback={
            <Dato
              nombre="Casillas correctas"
              valor={`${paso().buenas} de ${paso().llenas}`}
              activa={paso().buenas === paso().llenas && paso().llenas > 0}
            />
          }
        >
          <Dato
            nombre="Filas en memoria"
            valor={`${Math.min(2, n())} de ${n()}`}
            activa
          />
          <Show when={fin()}>
            <Dato
              nombre="Con dos filas"
              valor={String(palindromoDosFilas(s()))}
            />
          </Show>
        </Show>
      </div>

      <Rejilla
        s={s}
        t={() => paso().t}
        geo={geo}
        celda={() => paso().celda}
        lecturas={() => paso().lecturas}
        mala={(i, j) => {
          const v = paso().t[i]?.[j];
          return v !== undefined && v !== real()[i]?.[j];
        }}
        {...(memoria
          ? {
              apagada: (i: number) =>
                !fin() && i !== iActual() && i !== iActual() + 1,
            }
          : {})}
        etiqueta={`Tabla de ${s()}: ${paso().llenas} casillas llenas, ${paso().buenas} correctas.`}
      />

      <p class="m-0 type-caption text-muted-foreground">
        {memoria
          ? "Las filas que se apagan ya no las lee nadie."
          : "Una casilla con 0? se leyó sin haberse llenado. Un número con ! no es la respuesta de su trozo."}
      </p>

      <Show when={!memoria}>
        <Selector
          etiqueta="Orden de las filas"
          opciones={[
            { id: "sube", nombre: "i subiendo, desde 0" },
            { id: "baja", nombre: "i bajando, desde n − 1" },
          ]}
          valor={orden}
          alElegir={(v) => {
            setOrden(v);
            r.cargar(trazarPalindromo(s(), v));
          }}
        />
      </Show>

      <CampoDatos
        etiqueta="Tu palabra, hasta 6 letras"
        inicial="bcab"
        accion="Llenar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "banana", texto: "banana" },
          { nombre: "abba", texto: "abba" },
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

const vacia = (n: number): Valor[][] =>
  Array.from({ length: n }, () => Array<Valor>(n).fill(undefined));

function Libre() {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const [s, setS] = createSignal("bcab");
  const [t, setT] = createSignal<Matriz>(vacia(4));
  const [actual, setActual] = createSignal<readonly [number, number]>();
  const [lecturas, setLecturas] = createSignal<readonly LecturaMatriz[]>([]);
  const [relato, setRelato] = createSignal(
    "La tabla es tuya. Toca las casillas en el orden que quieras: cada una se calcula con lo que haya en ese momento.",
  );
  const [error, setError] = createSignal("");
  const geo = usarGeometria(
    () => raiz,
    () => s().length,
  );
  const real = createMemo(() => resolverPalindromo(s()));
  const n = () => s().length;
  const total = () => (n() * (n() + 1)) / 2;
  const mala = (i: number, j: number) => {
    const v = t()[i]?.[j];
    return v !== undefined && v !== real()[i]?.[j];
  };
  const llenas = () =>
    t()
      .flat()
      .filter((v) => v !== undefined).length;
  const malas = () =>
    t().reduce(
      (cuenta, fila, i) => cuenta + fila.filter((_, j) => mala(i, j)).length,
      0,
    );

  const elegir = (i: number, j: number) => {
    const { valor, lecturas: leidas, vacias } = rellenarCelda(s(), t(), i, j);
    const nueva = t().map((f) => [...f]);
    nueva[i]![j] = valor;
    setT(nueva);
    setActual([i, j] as const);
    setLecturas(leidas);
    const nombre = `t[${i}][${j}]`;
    if (vacias.length > 0) {
      const lista = vacias.map(([x, y]) => `t[${x}][${y}]`).join(" y ");
      setRelato(
        `${nombre} = ${valor}, leyendo ${lista} vacía como 0. Puedes llenarla y volver a tocar ${nombre}.`,
      );
    } else if (valor !== real()[i]![j]) {
      setRelato(
        `${nombre} = ${valor}, y lo correcto es ${real()[i]![j]}: leyó una casilla equivocada. El error se copia hacia arriba.`,
      );
    } else if (nueva.flat().filter((v) => v !== undefined).length === total()) {
      setRelato(`Tabla completa. t[0][${n() - 1}] = ${nueva[0]![n() - 1]}.`);
    } else {
      setRelato(`${nombre} = ${valor}: todo lo que leyó ya estaba bien.`);
    }
  };
  const reiniciar = (palabra = s()) => {
    setS(palabra);
    setT(vacia(palabra.length));
    setActual(undefined);
    setLecturas([]);
    setRelato(
      "Tabla vacía. Empieza por las casillas que no dependen de nadie.",
    );
  };
  const enviar = (texto: string) => {
    const l = leerPalabras(texto, 1);
    if (!l.ok) return setError(l.error);
    setError("");
    reiniciar(l.palabras[0]!);
  };
  const lineas = () => {
    const c = actual();
    const clave =
      c === undefined
        ? undefined
        : c[0] === c[1]
          ? "base"
          : s()[c[0]] === s()[c[1]]
            ? "iguales"
            : "distintas";
    return CODIGO.map((l) => ({
      texto: l.texto,
      activa: clave !== undefined && l.clave === clave,
    }));
  };
  const completa = () => llenas() === total() && malas() === 0;

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Casillas llenas" valor={`${llenas()} de ${total()}`} />
        <Dato
          nombre="Con número equivocado"
          valor={String(malas())}
          activa={completa()}
        />
      </div>

      <Rejilla
        s={s}
        t={t}
        geo={geo}
        celda={actual}
        lecturas={lecturas}
        mala={mala}
        alElegir={elegir}
        etiqueta={`Tabla de ${s()} para llenar a mano.`}
      />

      <CampoDatos
        etiqueta="Tu palabra, hasta 6 letras"
        inicial="bcab"
        accion="Empezar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "banana", texto: "banana" },
          { nombre: "radar", texto: "radar" },
        ]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{relato()}</p>
        </div>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={() => reiniciar()}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}

export default function EscenaTriangulo(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Show when={c === "libre" ? undefined : c} keyed fallback={<Libre />}>
      {(capitulo) => <Recorrido capitulo={capitulo} />}
    </Show>
  );
}
