/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarConteo,
  type Colocacion,
  type Ficha,
  type PasoConteo,
} from "@lib/study/escenas/limite-de-ordenar";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "contar" | "estable";

const INICIAL: Record<Capitulo, string> = {
  contar: "3, 1, 2, 1, 0, 3, 1",
  estable: "2, 1, 2, 0, 1",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  contar: [
    { nombre: "Todos iguales", texto: "4, 4, 4, 4" },
    { nombre: "Un hueco grande", texto: "0, 9, 0, 9" },
  ],
  estable: [
    { nombre: "Muchos iguales", texto: "1, 1, 1, 0, 1" },
    { nombre: "Sin repetidos", texto: "3, 0, 2" },
  ],
};

const COLOCACIONES: { id: Colocacion; nombre: string }[] = [
  { id: "izquierda", nombre: "De izquierda a derecha" },
  { id: "derecha", nombre: "De derecha a izquierda" },
  { id: "desde-conteos", nombre: "Solo con los conteos" },
];

type Fase = PasoConteo["fase"];
type Linea = { texto: string; fases?: readonly Fase[] };

const PRIMERAS: Linea[] = [
  { texto: "función conteo(a, k):  # claves de 0 a k" },
  { texto: "    c ← array de k + 1 ceros", fases: ["inicio"] },
  { texto: "    para cada x en a:" },
  { texto: "        c[x] ← c[x] + 1", fases: ["cuenta"] },
];

const ACUMULAR: Linea[] = [
  { texto: "    inicio ← array de k + 1 ceros" },
  { texto: "    suma ← 0" },
  { texto: "    para v desde 0 hasta k:" },
  { texto: "        inicio[v] ← suma", fases: ["acumula"] },
  { texto: "        suma ← suma + c[v]", fases: ["acumula"] },
];

const colocar = (sentido: string): Linea[] => [
  { texto: "    r ← array de longitud(a)" },
  { texto: `    para cada x en a, ${sentido}:` },
  { texto: "        r[inicio[x]] ← x", fases: ["coloca"] },
  { texto: "        inicio[x] ← inicio[x] + 1", fases: ["coloca"] },
  { texto: "    devolver r", fases: ["fin"] },
];

const CODIGO: Record<Colocacion, Linea[]> = {
  izquierda: [...PRIMERAS, ...ACUMULAR, ...colocar("de izquierda a derecha")],
  derecha: [...PRIMERAS, ...ACUMULAR, ...colocar("de derecha a izquierda")],
  "desde-conteos": [
    ...PRIMERAS,
    { texto: "    para v desde 0 hasta k:" },
    { texto: "        escribir v, c[v] veces", fases: ["coloca"] },
    { texto: "    # las claves salen; lo demás, no", fases: ["fin"] },
  ],
};

const LEER = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 9, largoMin: 2, largoMax: 10 });

const FASES: Record<Fase, string> = {
  inicio: "Preparar",
  cuenta: "1. Contar",
  acumula: "2. Acumular",
  coloca: "3. Colocar",
  fin: "Listo",
};

const ROTULO = 50;
const CELDA_ALTO = 40;
const CAJA_ALTO = 32;
const Y_A = 18;
const Y_PUNTERO = Y_A + CELDA_ALTO + 2;
const Y_CLAVES = 92;
const Y_C = Y_CLAVES + 6;
const Y_INICIO = Y_C + CAJA_ALTO + 4;
const Y_R_ROTULO = Y_INICIO + CAJA_ALTO + 24;
const Y_R = Y_R_ROTULO + 6;
const ALTO = Y_R + CELDA_ALTO + 18;

export default function EscenaConteo(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const estable = c === "estable";
  const [error, setError] = createSignal("");
  const [colocacion, setColocacion] = createSignal<Colocacion>("izquierda");
  const primero = LEER(INICIAL[c]);
  const [claves, setClaves] = createSignal<readonly number[]>(
    primero.ok ? primero.valores : [1, 0],
  );
  const trazar = (a: readonly number[]) =>
    trazarConteo(a, colocacion(), !estable);
  const r = usarPasos(
    () => raiz,
    () => trazar(claves()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;

  const enviar = (texto: string) => {
    const l = LEER(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setClaves(l.valores);
    r.cargar(trazar(l.valores));
  };
  const elegir = (v: Colocacion) => {
    setColocacion(v);
    r.cargar(trazar(claves()));
  };
  const lineas = () =>
    CODIGO[colocacion()].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={estable}>
        <div
          role="group"
          aria-label="Cómo se coloca"
          class="flex flex-wrap gap-2"
        >
          <For each={COLOCACIONES}>
            {(o) => (
              <button
                type="button"
                aria-pressed={colocacion() === o.id ? "true" : "false"}
                class={colocacion() === o.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(o.id)}
              >
                {o.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Pasada" valor={FASES[paso().fase]} activa />
        <Dato
          nombre="suma"
          valor={r.espera() ? "?" : String(paso().suma)}
          activa={paso().fase === "acumula"}
        />
        <Dato nombre="Pasos" valor={String(paso().pasos)} />
        <Dato nombre="Comparaciones" valor="0" />
      </div>

      <Tablero
        paso={paso}
        ancho={ancho}
        conNotas={estable}
        tapada={() => Boolean(r.espera())}
      />

      <p class="m-0 type-caption text-muted-foreground">
        {estable
          ? "La letra de cada ficha dice en qué orden entró ese valor: son los datos que viajan con la clave."
          : "c cuenta cada clave; inicio dice dónde empieza en r. Cada ficha vuela de a a r."}
      </p>

      <CampoDatos
        etiqueta="Tus claves, de 0 a 9"
        inicial={INICIAL[c]}
        accion="Ordenar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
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

function Tablero(props: {
  paso: () => PasoConteo;
  ancho: () => number;
  conNotas: boolean;
  tapada: () => boolean;
}) {
  const paso = props.paso;
  const lienzo = () => props.ancho() - 40;
  const n = () => paso().a.length;
  const celda = createMemo(() => Math.min(52, lienzo() / n()));
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const claves = () => paso().k + 1;
  const caja = createMemo(() => Math.min(44, (lienzo() - ROTULO) / claves()));
  const xClave = (v: number) => ROTULO + v * caja();
  const celdas = createMemo(() => paso().a.map((_, k) => k));
  const sitio = (id: number) => paso().r.findIndex((f) => f?.id === id);
  const inicioDe = (v: number) => {
    if (props.tapada() && paso().oculta === v) return "?";
    return String(paso().inicio[v] ?? "·");
  };

  return (
    <svg
      role="img"
      aria-label={`Entrada: ${paso()
        .a.map((f) => f.clave)
        .join(", ")}. Conteos: ${paso().c.join(", ")}. Resultado: ${paso()
        .r.map((f) => f?.clave ?? "vacío")
        .join(", ")}.`}
      viewBox={`0 0 ${lienzo()} ${ALTO}`}
      class="h-auto w-full text-foreground"
    >
      <text x={0} y={11} class="fill-muted-foreground text-[12px]">
        a: la entrada
      </text>
      <text x={0} y={Y_R_ROTULO} class="fill-muted-foreground text-[12px]">
        r: el resultado
      </text>

      <For each={celdas()}>
        {(k) => (
          <g>
            <rect
              x={xDe(k) + 1}
              y={Y_A}
              width={celda() - 2}
              height={CELDA_ALTO}
              rx="7"
              stroke-width="1.5"
              class="fill-none stroke-border"
            />
            <text
              x={xDe(k) + celda() / 2}
              y={Y_A + CELDA_ALTO / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[14px]"
            >
              {paso().a[k]?.clave}
            </text>
            <rect
              x={xDe(k) + 1}
              y={Y_R}
              width={celda() - 2}
              height={CELDA_ALTO}
              rx="7"
              stroke-width="1.5"
              data-foco={paso().destino === k ? "" : undefined}
              class="escena-cubeta transition-colors duration-200"
            />
            <text
              x={xDe(k) + celda() / 2}
              y={Y_R + CELDA_ALTO + 13}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k}
            </text>
            <Show when={paso().r[k]?.nota === ""}>
              <text
                x={xDe(k) + celda() / 2}
                y={Y_R + CELDA_ALTO / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[15px] font-semibold"
              >
                {paso().r[k]?.clave}
              </text>
            </Show>
          </g>
        )}
      </For>

      <text
        x={0}
        y={Y_C + CAJA_ALTO / 2}
        dominant-baseline="central"
        class="fill-current font-mono text-[13px]"
      >
        c
      </text>
      <text
        x={0}
        y={Y_INICIO + CAJA_ALTO / 2}
        dominant-baseline="central"
        class="fill-current font-mono text-[13px]"
      >
        inicio
      </text>
      <text x={0} y={Y_CLAVES} class="fill-muted-foreground text-[12px]">
        clave
      </text>
      <For keyed={false} each={paso().c}>
        {(cuantos, v) => (
          <g>
            <text
              x={xClave(v) + caja() / 2}
              y={Y_CLAVES}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {v}
            </text>
            <rect
              x={xClave(v) + 1}
              y={Y_C}
              width={caja() - 2}
              height={CAJA_ALTO}
              rx="6"
              stroke-width="1.5"
              data-foco={
                paso().v === v && paso().fase === "cuenta" ? "" : undefined
              }
              class="escena-cubeta transition-colors duration-200"
            />
            <text
              x={xClave(v) + caja() / 2}
              y={Y_C + CAJA_ALTO / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[14px]"
            >
              {cuantos()}
            </text>
            <rect
              x={xClave(v) + 1}
              y={Y_INICIO}
              width={caja() - 2}
              height={CAJA_ALTO}
              rx="6"
              stroke-width="1.5"
              data-foco={
                paso().v === v &&
                (paso().fase === "acumula" || paso().fase === "coloca")
                  ? ""
                  : undefined
              }
              class="escena-cubeta transition-colors duration-200"
            />
            <text
              x={xClave(v) + caja() / 2}
              y={Y_INICIO + CAJA_ALTO / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[14px]"
            >
              {inicioDe(v)}
            </text>
          </g>
        )}
      </For>

      <Show when={paso().i !== undefined}>
        <Vuelo x={() => xDe(paso().i ?? 0) + celda() / 2} y={() => Y_PUNTERO}>
          <path d="M0 0 L6 9 L-6 9 Z" class="fill-gold" />
        </Vuelo>
      </Show>

      <For each={celdas()}>
        {(id) => (
          <FichaEnVuelo
            ficha={() => paso().a[id]}
            ancho={celda}
            x={() => {
              const s = sitio(id);
              return xDe(s >= 0 ? s : id) + 1;
            }}
            y={() => (sitio(id) >= 0 ? Y_R : Y_A)}
            activa={() => paso().i === id}
            conNota={props.conNotas}
          />
        )}
      </For>
    </svg>
  );
}

function FichaEnVuelo(props: {
  ficha: () => Ficha | undefined;
  ancho: () => number;
  x: () => number;
  y: () => number;
  activa: () => boolean;
  conNota: boolean;
}) {
  const w = () => props.ancho() - 2;
  return (
    <Vuelo x={props.x} y={props.y}>
      <rect
        width={w()}
        height={CELDA_ALTO}
        rx="7"
        stroke-width="1.5"
        data-foco={props.activa() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={w() / 2}
        y={CELDA_ALTO / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[15px] font-semibold"
      >
        <tspan>{props.ficha()?.clave}</tspan>
        <Show when={props.conNota}>
          <tspan dx="1" class="fill-muted-foreground text-[11px] font-normal">
            {props.ficha()?.nota}
          </tspan>
        </Show>
      </text>
    </Vuelo>
  );
}
