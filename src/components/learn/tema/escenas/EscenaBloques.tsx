/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  esPotenciaDe,
  trazarBloques,
  trazarCarrera,
  type PasoBloques,
  type PasoCarrera,
  type VersionPotencia,
} from "@lib/study/escenas/divide-y-venceras";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "bucle" | "partir" | "reutilizar" | "carrera";

const VERSION: Record<Exclude<Capitulo, "carrera">, VersionPotencia> = {
  bucle: "bucle",
  partir: "a",
  reutilizar: "b",
};

const CODIGO: Record<
  VersionPotencia,
  { texto: string; fases?: readonly PasoBloques["fase"][] }[]
> = {
  bucle: [
    { texto: "función potencia(x, n):" },
    { texto: "    r ← x", fases: ["inicio"] },
    { texto: "    para i desde 2 hasta n:", fases: ["multiplica"] },
    { texto: "        r ← r × x", fases: ["multiplica"] },
    { texto: "    devolver r", fases: ["fin"] },
  ],
  a: [
    { texto: "función potencia_a(x, n):" },
    { texto: "    si n = 1:", fases: ["inicio"] },
    { texto: "        devolver x", fases: ["inicio"] },
    {
      texto: "    devolver potencia_a(x, n / 2) × potencia_a(x, n / 2)",
      fases: ["multiplica", "fin"],
    },
  ],
  b: [
    { texto: "función potencia_b(x, n):" },
    { texto: "    si n = 1:", fases: ["inicio"] },
    { texto: "        devolver x", fases: ["inicio"] },
    { texto: "    h ← potencia_b(x, n / 2)", fases: ["multiplica"] },
    { texto: "    devolver h × h", fases: ["multiplica", "fin"] },
  ],
};

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const ERROR_N = "Usa una potencia de 2: 2, 4, 8, 16, 32 o 64.";

const VOLADOS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const elevado = (k: number) =>
  `x${[...String(k)].map((d) => VOLADOS[Number(d)]).join("")}`;

function leerN(texto: string) {
  const l = leerNumeros(texto, { min: 2, max: 64, largoMin: 1, largoMax: 1 });
  if (!l.ok) return { ok: false as const, error: ERROR_N };
  const n = l.valores[0]!;
  return esPotenciaDe(n, 2)
    ? { ok: true as const, n }
    : { ok: false as const, error: ERROR_N };
}

const EJEMPLOS = [
  { nombre: "n = 4", texto: "4" },
  { nombre: "n = 16", texto: "16" },
  { nombre: "n = 64", texto: "64" },
];

const ALTO_FICHA = 56;
const ARRIBA = 32;

function CapituloBloques(props: { version: VersionPotencia }) {
  let raiz: HTMLDivElement | undefined;
  const version = props.version;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoBloques>(
    () => raiz,
    () => trazarBloques(8, version),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const n = () => paso().n;
  const hueco = () => (n() > 16 ? 1 : 5);
  const celda = createMemo(() =>
    Math.min(48, (lienzo() - hueco() * (n() - 1)) / n()),
  );
  const bloqueDe = (k: number) =>
    paso().bloques.findIndex(([lo, hi]) => k >= lo && k < hi);
  const x0 = () =>
    (lienzo() - n() * celda() - hueco() * (paso().bloques.length - 1)) / 2;
  const xDe = (k: number) => x0() + k * celda() + hueco() * bloqueDe(k);
  const ids = createMemo(() => [...Array(n()).keys()]);

  const fuera = (k: number) => version === "b" && k >= paso().bloques[0]![1];
  const copia = (k: number) => paso().copias.includes(k);
  const enFoco = (k: number) => {
    const f = paso().foco;
    return !!f && k >= f[0] && k < f[1];
  };
  const reales = createMemo(() => paso().bloques.filter(([lo]) => !fuera(lo)));
  const mayor = () => Math.max(...reales().map(([lo, hi]) => hi - lo));
  const porNivel = () =>
    paso()
      .porTamano.map(([tam, veces]) => `${veces} de ${elevado(tam)}`)
      .join(" · ");

  const enviar = (texto: string) => {
    const l = leerN(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarBloques(l.n, version));
  };
  const lineas = () =>
    CODIGO[version].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Multiplicaciones"
          valor={String(paso().multiplicaciones)}
          activa={paso().fase === "multiplica"}
        />
        <Dato nombre="Queremos" valor={elevado(n())} />
        <Dato nombre="Bloque mayor" valor={elevado(mayor())} />
      </div>

      <svg
        role="img"
        aria-label={`Queremos x a la ${n()}. Hay ${reales().length} bloques y el mayor mide ${mayor()}. Van ${paso().multiplicaciones} multiplicaciones.`}
        viewBox={`0 0 ${lienzo()} ${ARRIBA + ALTO_FICHA + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For each={ids()}>
          {(k) => (
            <Vuelo x={() => xDe(k)} y={() => ARRIBA}>
              <rect
                width={Math.max(1, celda())}
                height={ALTO_FICHA}
                rx={celda() < 12 ? 1 : 7}
                stroke-width="1.5"
                stroke-dasharray={copia(k) || fuera(k) ? "4 3" : undefined}
                data-foco={enFoco(k) ? "" : undefined}
                class={
                  fuera(k)
                    ? "fill-none stroke-border"
                    : "escena-cubeta transition-colors duration-200"
                }
              />
              <Show when={celda() >= 18 && !fuera(k)}>
                <text
                  x={celda() / 2}
                  y={ALTO_FICHA / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "font-mono font-semibold",
                    copia(k) ? "fill-muted-foreground" : "fill-current",
                    celda() < 30 ? "text-[13px]" : "text-[17px]",
                  ]}
                >
                  x
                </text>
              </Show>
            </Vuelo>
          )}
        </For>
        <For each={reales()}>
          {([lo, hi]) => (
            <Show when={(hi - lo) * celda() >= 26}>
              <text
                x={xDe(lo) + ((hi - lo) * celda()) / 2}
                y={ARRIBA - 10}
                text-anchor="middle"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                {elevado(hi - lo)}
              </text>
            </Show>
          )}
        </For>
      </svg>

      <Show when={version !== "bucle"}>
        <p class="m-0 min-h-6 font-mono text-sm text-muted-foreground">
          <Show when={paso().porTamano.length > 0}>
            Bloques pegados: {porNivel()}
          </Show>
        </p>
      </Show>
      <Show when={version === "b"}>
        <p class="m-0 type-caption text-muted-foreground">
          Borde punteado con x: copia de h, no se calculó. Punteado vacío:
          todavía no existe.
        </p>
      </Show>

      <CampoDatos
        etiqueta="Tu n"
        inicial="8"
        accion="Calcular"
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

const FILA = 74;

const CODIGO_CARRERA: Record<VersionPotencia, string> = {
  bucle: "r ← r × x  # una vez por vuelta",
  a: "potencia_a(x, n / 2) × potencia_a(x, n / 2)",
  b: "h ← potencia_b(x, n / 2)  # luego h × h",
};

function CapituloCarrera() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCarrera>(
    () => raiz,
    () => trazarCarrera(64),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const larga = () => Math.max(...paso().filas.map((f) => f.total));
  const hecho = (total: number) => Math.min(paso().t, total);
  const enviar = (texto: string) => {
    const l = leerN(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarCarrera(l.n));
  };
  const lineas = () =>
    paso().filas.map((f) => ({
      texto: CODIGO_CARRERA[f.version],
      activa: !r.espera() && paso().t < f.total,
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={String(paso().n)} />
        <Dato
          nombre="Multiplicaciones hechas"
          valor={String(paso().t)}
          activa
        />
      </div>
      <svg
        role="img"
        aria-label={`Tres formas de calcular x a la ${paso().n}. ${paso()
          .filas.map((f) => `${f.nombre}: ${hecho(f.total)}`)
          .join(". ")}.`}
        viewBox={`0 0 ${lienzo()} ${paso().filas.length * FILA}`}
        class="h-auto w-full text-foreground"
      >
        <For each={paso().filas}>
          {(f, k) => {
            const y = () => k() * FILA;
            const terminada = () => paso().t >= f.total;
            return (
              <g>
                <text y={y() + 14} class="fill-foreground text-[13px]">
                  <tspan class="font-mono font-semibold">{f.nombre}</tspan>
                  <tspan class="fill-muted-foreground"> · {f.ficha}</tspan>
                </text>
                <rect
                  y={y() + 24}
                  width={(lienzo() * f.total) / larga()}
                  height={30}
                  rx="7"
                  stroke-width="1"
                  stroke-dasharray="4 3"
                  class="fill-none stroke-border"
                />
                <rect
                  y={y() + 24}
                  width={(lienzo() * hecho(f.total)) / larga()}
                  height={30}
                  rx="7"
                  class={[
                    "transition-[width] duration-500 motion-reduce:transition-none",
                    terminada() ? "fill-gold/60" : "fill-gold/25",
                  ]}
                />
                <text
                  x={lienzo() - 6}
                  y={y() + 39}
                  text-anchor="end"
                  dominant-baseline="central"
                  class="fill-foreground font-mono text-[15px] font-semibold"
                >
                  {hecho(f.total)}
                  {terminada() ? " ✓" : ""}
                </text>
              </g>
            );
          }}
        </For>
      </svg>
      <CampoDatos
        etiqueta="Tu n"
        inicial="64"
        accion="Correr"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "n = 8", texto: "8" },
          { nombre: "n = 16", texto: "16" },
          { nombre: "n = 32", texto: "32" },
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

export default function EscenaBloques(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch>
      <Match when={c === "carrera"}>
        <CapituloCarrera />
      </Match>
      <Match when={c !== "carrera"}>
        <CapituloBloques version={VERSION[c as Exclude<Capitulo, "carrera">]} />
      </Match>
    </Switch>
  );
}
