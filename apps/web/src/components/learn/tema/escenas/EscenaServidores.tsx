/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  garantia,
  numero,
  repartirTareas,
  repartoOptimo,
  trazarCotas,
  trazarPruebaReparto,
  trazarRepartir,
  type FaseReparto,
  type PasoReparto,
} from "@lib/study/escenas/aproximacion";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Deslizador, Regla, type Carril } from "./aproximacion-partes";
import { Lateral } from "./comun";

export type Capitulo = "repartir" | "cotas" | "prueba";

const CODIGO: Record<
  Capitulo,
  { texto: string; fases?: readonly FaseReparto[] }[]
> = {
  repartir: [
    { texto: "función repartir(tareas, m):" },
    { texto: "    carga[0..m − 1] ← 0", fases: ["inicio"] },
    { texto: "    para cada t en tareas:", fases: ["mira"] },
    {
      texto: "        i ← servidor con menor carga",
      fases: ["mira", "coloca"],
    },
    { texto: "        carga[i] ← carga[i] + t", fases: ["coloca"] },
    { texto: "    devolver el mayor valor de carga", fases: ["fin", "optimo"] },
  ],
  cotas: [
    { texto: "OPT ≥ la tarea más larga", fases: ["larga"] },
    { texto: "OPT ≥ suma / m", fases: ["promedio"] },
    { texto: "OPT ≥ la mayor de las dos", fases: ["manda", "optimo"] },
  ],
  prueba: [
    { texto: "t ← última tarea del más cargado", fases: ["ultima"] },
    { texto: "L ← su carga antes de recibir t", fases: ["ultima", "momento"] },
    { texto: "todos tenían al menos L", fases: ["todos"] },
    { texto: "L ≤ (suma − t) / m", fases: ["resta"] },
    { texto: "L + t ≤ suma / m + t × (1 − 1/m)", fases: ["suma"] },
    { texto: "L + t ≤ OPT + OPT × (1 − 1/m)", fases: ["cotas"] },
    { texto: "L + t ≤ (2 − 1/m) × OPT", fases: ["factor"] },
  ],
};

const EJEMPLOS = [
  { nombre: "Seis unos y un 4", texto: "1, 1, 1, 1, 1, 1, 4" },
  { nombre: "Seis unos y un 3", texto: "1, 1, 1, 1, 1, 1, 3" },
  { nombre: "La grande primero", texto: "4, 1, 1, 1, 1, 1, 1" },
  { nombre: "Variada", texto: "5, 7, 3, 4, 6, 2, 8" },
];

const trazar = (c: Capitulo, t: readonly number[], m: number): PasoReparto[] =>
  c === "repartir"
    ? trazarRepartir(t, m)
    : c === "cotas"
      ? trazarCotas(t, m)
      : trazarPruebaReparto(t, m);

const leer = (texto: string) =>
  leerNumeros(texto, { min: 1, max: 20, largoMin: 2, largoMax: 10 });

const ALTO = 320;
const TECHO = 66;
const SUELO = ALTO - 26;
const CUNETA = 40;
const LADO = 30;
const NUMERO_MIN = 18;

export default function EscenaServidores(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let caja: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal("");
  const [tareas, setTareas] = createSignal<readonly number[]>([
    1, 1, 1, 1, 1, 1, 4,
  ]);
  const [m, setM] = createSignal(3);
  const r = usarPasos(
    () => raiz,
    () => trazar(c, tareas(), m()),
  );
  const ancho = usarAncho(() => caja);
  const paso = r.paso;
  const n = () => paso().tareas.length;

  const final = createMemo(() =>
    Math.max(...repartirTareas(paso().tareas, paso().m).cargas),
  );
  const unidad = () => (SUELO - TECHO) / final();
  const columna = () => (ancho() - CUNETA) / paso().m;
  const lado = () => Math.min(120, columna() - 8);
  const xColumna = (s: number) =>
    CUNETA + s * columna() + (columna() - lado()) / 2;
  const pasoEspera = () => Math.min(LADO + 4, ancho() / Math.max(1, n()));
  const ladoEspera = () => Math.min(LADO, pasoEspera() - 2);

  const piezas = createMemo(() => {
    const p = paso();
    const bases = new Array<number>(p.m).fill(0);
    return p.tareas.map((t, i) => {
      if (i >= p.colocadas)
        return {
          x: (i - p.colocadas) * pasoEspera(),
          y: 0,
          w: ladoEspera(),
          h: LADO,
        };
      const s = p.reparto[i]!;
      const base = bases[s]!;
      bases[s] = base + t;
      return {
        x: xColumna(s),
        y: SUELO - (base + t) * unidad(),
        w: lado(),
        h: t * unidad(),
      };
    });
  });

  const nombreServidor = (s: number) =>
    columna() >= 80 ? `Servidor ${s}` : `Serv. ${s}`;

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setTareas(l.valores);
    r.cargar(trazar(c, l.valores, m()));
  };
  const cambiarM = (v: number) => {
    setM(v);
    r.cargar(trazar(c, tareas(), v));
  };
  const lineas = () =>
    CODIGO[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  const optReal = createMemo(
    () => repartoOptimo(paso().tareas, paso().m).makespan,
  );
  const opt = () => (r.espera() ? undefined : paso().opt);
  const makespan = () => paso().makespan ?? Math.max(...paso().cargas);
  const limite = () => {
    const o = opt();
    return o === undefined ? undefined : garantia(paso().m) * o;
  };
  const carriles = (): Carril[] => {
    const base: Carril[] =
      c === "cotas"
        ? [
            { nombre: "Más larga", valor: paso().larga, tono: "base" },
            { nombre: "Promedio", valor: paso().promedio, tono: "base" },
          ]
        : [];
    return [
      ...base,
      { nombre: "Óptimo", valor: opt(), tono: "base" },
      { nombre: "Makespan", valor: makespan(), tono: "resultado" },
      { nombre: "Garantía", valor: limite(), tono: "limite" },
    ];
  };
  const maximo = () => garantia(paso().m) * optReal();
  const nivel = () => (r.espera() && c !== "prueba" ? undefined : paso().nivel);
  const yNivel = () => SUELO - (nivel() ?? 0) * unidad();
  const descripcion = () =>
    `${paso().m} servidores con cargas ${paso().cargas.join(", ")}. Faltan ${n() - paso().colocadas} tareas por colocar.`;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div ref={caja} class="w-full">
        <svg
          role="img"
          aria-label={descripcion()}
          viewBox={`0 0 ${ancho()} ${ALTO}`}
          class="block h-auto w-full text-foreground"
        >
          <line
            x1={CUNETA}
            x2={ancho()}
            y1={SUELO}
            y2={SUELO}
            stroke-width="1.5"
            class="stroke-border"
          />
          <For keyed={false} each={paso().cargas}>
            {(carga, s) => (
              <g>
                <text
                  x={xColumna(s) + lado() / 2}
                  y={ALTO - 7}
                  text-anchor="middle"
                  class="fill-muted-foreground text-[13px]"
                >
                  {nombreServidor(s)}
                </text>
                <text
                  x={xColumna(s) + lado() / 2}
                  y={SUELO - carga() * unidad() - 6}
                  text-anchor="middle"
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {carga()}
                </text>
              </g>
            )}
          </For>
          <For each={paso().tareas}>
            {(t, i) => {
              const p = () => piezas()[i()]!;
              return (
                <Vuelo x={() => p().x} y={() => p().y}>
                  <rect
                    width={p().w}
                    height={p().h}
                    rx="6"
                    stroke-width="1.5"
                    data-foco={
                      paso().marcada === i() && nivel() === undefined
                        ? ""
                        : undefined
                    }
                    class="escena-cubeta transition-all duration-500 motion-reduce:transition-none"
                  />
                  <Show when={p().h >= NUMERO_MIN}>
                    <text
                      x={p().w / 2}
                      y={p().h / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-foreground font-mono text-[14px] font-semibold"
                    >
                      {t}
                    </text>
                  </Show>
                </Vuelo>
              );
            }}
          </For>
          <Show when={nivel() !== undefined}>
            <line
              x1={CUNETA}
              x2={ancho()}
              y1={yNivel()}
              y2={yNivel()}
              stroke-width="2.5"
              stroke-dasharray="7 5"
              class="stroke-gold"
            />
            <text
              x={CUNETA - 6}
              y={yNivel() + 5}
              text-anchor="end"
              class="fill-foreground font-mono text-[13px] font-semibold"
            >
              {numero(nivel()!)}
            </text>
          </Show>
        </svg>
      </div>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Razón medida"
          valor={opt() === undefined ? "?" : numero(final() / opt()!)}
          activa={opt() !== undefined}
        />
        <Dato nombre="Garantía, 2 − 1/m" valor={numero(garantia(paso().m))} />
      </div>
      <Regla carriles={carriles} maximo={maximo} />
      <Deslizador
        nombre="m, servidores"
        min={2}
        max={4}
        valor={m}
        alCambiar={cambiarM}
      />
      <CampoDatos
        etiqueta="Tus tareas, en orden"
        inicial="1, 1, 1, 1, 1, 1, 4"
        accion="Repartir"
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
