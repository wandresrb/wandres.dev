/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { cifra } from "@lib/study/escenas/quicksort";
import {
  GRUPOS,
  trazarCota,
  trazarEmbudo,
  type NivelCota,
  type PasoCota,
  type PasoEmbudo,
  type ReglaPivote,
  type Ronda,
  type TamanoGrupo,
} from "@lib/study/escenas/seleccion";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "azar" | "fijo" | "cota" | "cota-tres";

const AZAR = [
  "función partir_al_azar(a, lo, hi):",
  "    r ← entero al azar entre lo y hi",
  "    intercambiar a[r] y a[hi]",
  "    devolver partir(a, lo, hi)",
];

const FIJO = [
  "función partir(a, lo, hi):",
  "    x ← a[hi]    # siempre el último",
  "    ...",
];

const SEGURO = (g: number) => [
  "función seleccionar_seguro(a, k):",
  `    para cada grupo de ${g} valores seguidos de a:`,
  "        hallar la mediana del grupo",
  `    m ← seleccionar_seguro(medianas, ⌈n / ${g} / 2⌉)`,
  "    p ← partir(a) con m como pivote",
  "    seguir por un lado, como quickselect",
];

const FILA = 26;
const COL_CIFRA = 62;
const ARRIBA = 24;
const VENTANA = 12;
const ALTO_TOTAL = 62;

const INICIAL: Record<Capitulo, { n: number; k: number }> = {
  azar: { n: 1000, k: 500 },
  fijo: { n: 30, k: 15 },
  cota: { n: 1000000, k: 1 },
  "cota-tres": { n: 1000000, k: 1 },
};

export default function EscenaEmbudo(props: { capitulo: Capitulo }) {
  const corrida = () => {
    const c = props.capitulo;
    return c === "azar" || c === "fijo" ? c : undefined;
  };
  return (
    <Show
      when={corrida()}
      fallback={<Niveles inicial={props.capitulo === "cota" ? 5 : 3} />}
    >
      {(c) => <Corrida capitulo={c()} />}
    </Show>
  );
}

function Corrida(props: { capitulo: "azar" | "fijo" }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [n, setN] = createSignal(INICIAL[c].n);
  const [k, setK] = createSignal(INICIAL[c].k);
  const [regla, setRegla] = createSignal<ReglaPivote>(
    c === "fijo" ? "ultimo" : "azar",
  );
  const [semilla, setSemilla] = createSignal(3);
  const [error, setError] = createSignal("");
  const trazar = () => trazarEmbudo(n(), k(), regla(), semilla());
  const r = usarPasos<PasoEmbudo>(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const area = () => lienzo() - COL_CIFRA;
  const xDe = (pos: number) => (pos / paso().n) * area();

  const visibles = () => Math.min(paso().largo, VENTANA);
  const desde = () => Math.max(0, paso().rondas.length - VENTANA);
  const ventana = () => paso().rondas.slice(desde());
  const yFila = (q: number) => ARRIBA + (q - desde()) * FILA;
  const yTotal = () => ARRIBA + visibles() * FILA + 12;
  const actual = () => paso().rondas.at(-1);
  const espera = () => Boolean(r.espera());

  const leer = (texto: string) =>
    leerNumeros(texto, {
      min: 1,
      max: c === "fijo" ? 200 : 100000,
      largoMin: 2,
      largoMax: 2,
    });
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    const [nuevoN, nuevoK] = l.valores as [number, number];
    if (nuevoK > nuevoN) return setError("k no puede pasar de n.");
    setError("");
    setN(nuevoN);
    setK(nuevoK);
    flush();
    r.cargar(trazar());
  };
  const elegir = (v: ReglaPivote) => {
    setRegla(v);
    r.cargar(trazar());
  };
  const otrosDados = () => {
    setSemilla(semilla() + 1);
    r.cargar(trazar());
  };

  const lineas = () =>
    (regla() === "azar" ? AZAR : FIJO).map((texto, q) => ({
      texto,
      activa: !r.espera() && q === 1 && paso().rondas.length > 0,
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={espera() && d().oculto ? "?" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={`${paso().rondas.length} particiones. El rango actual tiene ${actual()?.m ?? paso().n} valores. Comparaciones: ${paso().total}.`}
        viewBox={`0 0 ${lienzo()} ${yTotal() + ALTO_TOTAL}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={12} class="fill-muted-foreground font-mono text-[13px]">
          0
        </text>
        <text
          x={area()}
          y={12}
          text-anchor="end"
          class="fill-muted-foreground font-mono text-[13px]"
        >
          {cifra(paso().n - 1)}
        </text>
        <text
          x={lienzo()}
          y={12}
          text-anchor="end"
          class="fill-muted-foreground text-[13px]"
        >
          Comp.
        </text>
        <line
          x1={xDe(paso().objetivo + 0.5)}
          x2={xDe(paso().objetivo + 0.5)}
          y1={ARRIBA - 6}
          y2={yTotal() - 8}
          stroke-width="1.5"
          stroke-dasharray="3 4"
          class="stroke-muted-foreground"
        />

        <For each={ventana()}>
          {(f) => (
            <FilaRango
              f={f}
              y={() => yFila(f.vuelta - 1)}
              xDe={xDe}
              alto={FILA - 8}
              derecha={lienzo}
              actual={() => f === actual()}
              secreto={() => espera() && f === actual()}
            />
          )}
        </For>

        <Show when={actual()}>
          {(f) => (
            <Vuelo x={() => xDe(f().lo)} y={() => yFila(f().vuelta - 1)}>
              <rect
                width={Math.max(4, xDe(f().hi + 1) - xDe(f().lo))}
                height={FILA - 8}
                rx="4"
                stroke-width="2"
                class="fill-transparent stroke-gold transition-[width] duration-500"
              />
            </Vuelo>
          )}
        </Show>

        <BarraTotal
          y={yTotal}
          valor={() => paso().total}
          tope={() => paso().tope}
          marca={() => paso().cota}
          nombre="8n"
          ancho={lienzo}
        />
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Cada fila es el rango vivo. Franja central: del 25 % al 75 %. Círculo
        lleno: pivote bueno. Hueco: malo. La línea punteada es el objetivo.
      </p>

      <div class="flex flex-wrap gap-2">
        <Show when={c === "fijo"}>
          <div
            role="group"
            aria-label="Regla del pivote"
            class="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={regla() === "ultimo" ? "true" : "false"}
              class={regla() === "ultimo" ? PRINCIPAL : BOTON}
              onClick={() => elegir("ultimo")}
            >
              Pivote: el último
            </button>
            <button
              type="button"
              aria-pressed={regla() === "azar" ? "true" : "false"}
              class={regla() === "azar" ? PRINCIPAL : BOTON}
              onClick={() => elegir("azar")}
            >
              Pivote: al azar
            </button>
          </div>
        </Show>
        <Show when={regla() === "azar"}>
          <button type="button" class={BOTON} onClick={otrosDados}>
            Otros dados
          </button>
        </Show>
      </div>

      <CampoDatos
        etiqueta={`Tu n y tu k${c === "fijo" ? ", n hasta 200" : ""}`}
        inicial={`${INICIAL[c].n}, ${INICIAL[c].k}`}
        accion="Correr"
        error={error}
        alEnviar={enviar}
        ejemplos={
          c === "azar"
            ? [
                { nombre: "Cien mil", texto: "100000, 50000" },
                { nombre: "El menor", texto: "1000, 1" },
              ]
            : [
                { nombre: "n = 100", texto: "100, 50" },
                { nombre: "El mayor", texto: "30, 30" },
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
      </Lateral>
    </div>
  );
}

function FilaRango(props: {
  f: Ronda;
  y: () => number;
  xDe: (pos: number) => number;
  alto: number;
  derecha: () => number;
  actual: () => boolean;
  secreto: () => boolean;
}) {
  const f = props.f;
  const x0 = () => props.xDe(f.lo);
  const ancho = () => Math.max(4, props.xDe(f.hi + 1) - x0());
  const central = () => props.xDe(f.lo + f.m * 0.25);
  const anchoCentral = () =>
    Math.max(0, props.xDe(f.lo + f.m * 0.75) - central());
  const xP = () => props.xDe(f.p + 0.5);
  return (
    <Vuelo x={() => 0} y={props.y}>
      <rect
        x={x0()}
        width={ancho()}
        height={props.alto}
        rx="4"
        stroke-width="1"
        class="escena-cubeta"
      />
      <rect
        x={central()}
        width={anchoCentral()}
        height={props.alto}
        class="fill-foreground/15"
      />
      <Show when={f.m > 1}>
        <circle
          cx={xP()}
          cy={props.alto / 2}
          r="5"
          stroke-width="2"
          class={
            props.secreto()
              ? "fill-muted-foreground stroke-muted-foreground"
              : f.buena
                ? "fill-foreground stroke-foreground"
                : "fill-background stroke-foreground"
          }
        />
      </Show>
      <text
        x={props.derecha()}
        y={props.alto / 2}
        text-anchor="end"
        dominant-baseline="central"
        class={[
          "font-mono text-[13px]",
          props.actual()
            ? "fill-foreground font-semibold"
            : "fill-muted-foreground",
        ]}
      >
        {cifra(f.comparaciones)}
      </text>
    </Vuelo>
  );
}

function BarraTotal(props: {
  y: () => number;
  valor: () => number;
  tope: () => number;
  marca: () => number | undefined;
  nombre: string;
  ancho: () => number;
}) {
  const xDe = (v: number) => (v / props.tope()) * props.ancho();
  return (
    <g>
      <text x={0} y={props.y() + 10} class="fill-muted-foreground text-[13px]">
        Total
      </text>
      <rect
        y={props.y() + 18}
        width={props.ancho()}
        height={14}
        rx="4"
        stroke-width="1"
        class="escena-cubeta"
      />
      <rect
        y={props.y() + 18}
        width={xDe(props.valor())}
        height={14}
        rx="4"
        class="fill-gold transition-[width] duration-300"
      />
      <Show when={props.marca()}>
        {(m) => (
          <>
            <line
              x1={xDe(m())}
              x2={xDe(m())}
              y1={props.y() + 12}
              y2={props.y() + 38}
              stroke-width="2"
              class="stroke-foreground"
            />
            <text
              x={xDe(m())}
              y={props.y() + 54}
              text-anchor="middle"
              class="fill-foreground font-mono text-[13px] font-semibold"
            >
              {props.nombre}
            </text>
          </>
        )}
      </Show>
    </g>
  );
}

function Niveles(props: { inicial: TamanoGrupo }) {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal(props.inicial);
  const [n, setN] = createSignal(1000000);
  const [error, setError] = createSignal("");
  const trazar = () => trazarCota(n(), g());
  const r = usarPasos<PasoCota>(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const espera = () => Boolean(r.espera());
  const lienzo = () => ancho() - 40;
  const area = () => lienzo() - COL_CIFRA;
  const niveles = createMemo(() =>
    espera() ? paso().niveles.slice(0, -1) : paso().niveles,
  );
  const yFila = (q: number) => ARRIBA + q * FILA;
  const yTotal = () => ARRIBA + paso().largo * FILA + 12;

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 100,
      max: 1000000000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    flush();
    r.cargar(trazar());
  };
  const elegir = (v: TamanoGrupo) => {
    setG(v);
    flush();
    r.cargar(trazar());
  };
  const marcaNombre = () => {
    const cota = paso().cota;
    return cota === undefined ? "" : `${Math.round(cota / paso().n)}n`;
  };
  const lineas = () =>
    SEGURO(g()).map((texto, q) => ({
      texto,
      activa: !r.espera() && (q === 1 || q === 4),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={espera() && d().oculto ? "?" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={`Árbol de la recurrencia con grupos de ${paso().g}: ${paso().niveles.length} niveles dibujados de ${paso().profundo}.`}
        viewBox={`0 0 ${lienzo()} ${yTotal() + ALTO_TOTAL}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={12} class="fill-muted-foreground text-[13px]">
          Cada tramo es una llamada
        </text>
        <text
          x={lienzo()}
          y={12}
          text-anchor="end"
          class="fill-muted-foreground text-[13px]"
        >
          Paga
        </text>
        <For each={niveles()}>
          {(x) => (
            <FilaNivel
              x={x}
              y={yFila(x.nivel)}
              alto={FILA - 8}
              n={paso().n}
              area={area()}
              derecha={lienzo()}
            />
          )}
        </For>
        <BarraTotal
          y={yTotal}
          valor={() =>
            espera() ? paso().total - paso().niveles.at(-1)!.suma : paso().total
          }
          tope={() => paso().tope}
          marca={() => paso().cota}
          nombre={marcaNombre()}
          ancho={lienzo}
        />
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        El ancho de una fila es lo que paga ese nivel: la raíz mide n. Cuando
        son demasiadas llamadas para dibujarlas, la fila es su suma. El costo se
        cuenta con la cota T(n/{g()}) y el lado más grande, no con una corrida.
      </p>

      <div
        role="group"
        aria-label="Tamaño de los grupos"
        class="flex flex-wrap gap-2"
      >
        <For each={GRUPOS}>
          {(v) => (
            <button
              type="button"
              aria-pressed={g() === v ? "true" : "false"}
              class={g() === v ? PRINCIPAL : BOTON}
              onClick={() => elegir(v)}
            >
              Grupos de {v}
            </button>
          )}
        </For>
      </div>

      <CampoDatos
        etiqueta="Tu n"
        inicial="1000000"
        accion="Calcular"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Mil", texto: "1000" },
          { nombre: "Mil millones", texto: "1000000000" },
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

function FilaNivel(props: {
  x: NivelCota;
  y: number;
  alto: number;
  n: number;
  area: number;
  derecha: number;
}) {
  const escala = () => props.area / props.n;
  const tramos = () => {
    const x = props.x;
    const lista = x.tamanos.length > 0 ? x.tamanos : [x.suma];
    let cursor = 0;
    return lista.map((t) => {
      const ancho = t * escala();
      const trozo = { x: cursor, ancho: Math.max(1, ancho - 2) };
      cursor += ancho;
      return trozo;
    });
  };
  return (
    <g transform={`translate(0 ${props.y})`}>
      <For each={tramos()}>
        {(t) => (
          <rect
            x={t.x}
            width={t.ancho}
            height={props.alto}
            rx="3"
            stroke-width="1"
            class="escena-cubeta"
          />
        )}
      </For>
      <text
        x={props.derecha}
        y={props.alto / 2}
        text-anchor="end"
        dominant-baseline="central"
        class="fill-muted-foreground font-mono text-[13px]"
      >
        {Math.round((props.x.suma / props.n) * 100)} %
      </text>
    </g>
  );
}
