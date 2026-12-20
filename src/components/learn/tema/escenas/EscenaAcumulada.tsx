/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import {
  leerConObjetivo,
  num,
  trazarEscalera,
  trazarSumas,
  type FaseSumas,
  type ModoSumas,
  type PasoSumas,
} from "@lib/study/escenas/hash-aplicado";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "escalera" | "tramos" | "errores";

const codigo = (
  modo: ModoSumas,
): { texto: string; fases?: readonly FaseSumas[] }[] => [
  { texto: "función tramos_con_suma(a, k):" },
  {
    texto: `    veces ← ${modo === "conjunto" ? "conjunto" : "tabla"} vacía`,
    fases: ["inicio"],
  },
  ...(modo === "sin-cero"
    ? [{ texto: "    # falta veces[0] ← 1" }]
    : modo === "conjunto"
      ? [{ texto: "    agregar 0 a veces", fases: ["inicio"] as const }]
      : [
          {
            texto: "    veces[0] ← 1   # la suma vacía",
            fases: ["inicio"] as const,
          },
        ]),
  { texto: "    s ← 0", fases: ["inicio"] },
  { texto: "    total ← 0", fases: ["inicio"] },
  { texto: "    para cada x en a:" },
  { texto: "        s ← s + x", fases: ["suma"] },
  ...(modo === "conjunto"
    ? [
        {
          texto: "        si s − k está en veces:",
          fases: ["cuenta"] as const,
        },
        { texto: "            total ← total + 1", fases: ["cuenta"] as const },
        { texto: "        agregar s a veces", fases: ["cuenta"] as const },
      ]
    : [
        {
          texto: "        total ← total + (veces[s − k], o 0 si no está)",
          fases: ["cuenta"] as const,
        },
        {
          texto: "        veces[s] ← (veces[s], o 0 si no está) + 1",
          fases: ["cuenta"] as const,
        },
      ]),
  { texto: "    devolver total", fases: ["fin"] },
];

const ESCALERA = [
  { texto: "función sumas(a):" },
  { texto: "    s[0] ← 0", fases: ["inicio"] as const },
  { texto: "    para i desde 0 hasta longitud(a) − 1:" },
  { texto: "        s[i + 1] ← s[i] + a[i]", fases: ["suma"] as const },
  { texto: "" },
  { texto: "# el tramo de p a q − 1 suma:" },
  { texto: "s[q] − s[p]", fases: ["tramo", "fin"] as const },
];

const MODOS: { id: ModoSumas; nombre: string }[] = [
  { id: "conjunto", nombre: "Con un conjunto" },
  { id: "sin-cero", nombre: "Sin veces[0] ← 1" },
  { id: "contador", nombre: "Correcto" },
];

const INICIAL = "2, 1, 3, -3, 3, 1 / 3";
const EJEMPLOS = [
  { nombre: "Sube y baja", texto: "1, -1, 1, -1, 1 / 0" },
  { nombre: "Solo positivos", texto: "1, 2, 3, 4 / 5" },
];

const MARGEN = 30;
const TECHO = 86;
const SUELO = 286;
const ALTO = 302;

export default function EscenaAcumulada(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [modo, setModo] = createSignal<ModoSumas>(
    props.capitulo === "errores" ? "conjunto" : "contador",
  );
  const [elegidos, setElegidos] = createSignal<readonly number[]>([]);
  let datos = INICIAL;
  const leer = (t: string) => leerConObjetivo(t, { largoMin: 2, largoMax: 7 });
  const escalera = props.capitulo === "escalera";
  const trazar = (a: number[], k: number) =>
    escalera ? trazarEscalera(a, k) : trazarSumas(a, k, { modo: modo() });
  const primero = leer(INICIAL);
  const r = usarPasos<PasoSumas>(
    () => raiz,
    () => (primero.ok ? trazar(primero.valores, primero.k) : []),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().a.length;
  const tramo = () => Math.min(84, (lienzo() - 2 * MARGEN) / n());
  const x0 = () => (lienzo() - tramo() * n()) / 2;
  const xDe = (q: number) => x0() + q * tramo();

  const escala = createMemo(() => {
    const alturas = r
      .pasos()
      .flatMap((p) => [...p.sumas, p.busca ?? p.sumas[0]!]);
    const lo = Math.min(...alturas);
    const hi = Math.max(...alturas);
    const unidad = Math.min(40, (SUELO - TECHO) / Math.max(1, hi - lo));
    const base = SUELO - (SUELO - TECHO - unidad * (hi - lo)) / 2;
    return (v: number) => base - (v - lo) * unidad;
  });
  const yDe = (v: number) => escala()(v);
  const puntos = () =>
    paso()
      .sumas.slice(0, paso().q + 1)
      .map((s, q) => ({ s, q }));
  const camino = () =>
    puntos()
      .map((p) => `${xDe(p.q)},${yDe(p.s)}`)
      .join(" ");
  const espera = () => Boolean(r.espera());
  const hallados = () => (espera() ? [] : paso().hallados);

  const marcado = () => {
    const e = elegidos();
    if (e.length === 2) return [Math.min(...e), Math.max(...e)] as const;
    return paso().marcado;
  };
  const tocable = () => escalera && paso().fase === "fin";
  const tocar = (q: number) => {
    const e = elegidos();
    setElegidos(e.length === 1 && e[0] !== q ? [e[0]!, q] : [q]);
  };
  const lectura = () => {
    const m = marcado();
    if (!m || elegidos().length !== 2) return undefined;
    const [p, q] = m;
    const v = paso().sumas[q]! - paso().sumas[p]!;
    const suma = paso().a.slice(p, q).map(num).join(" + ");
    return `${suma} = ${num(v)}, y ${num(paso().sumas[q]!)} − ${num(paso().sumas[p]!)} = ${num(v)}.${v === paso().k ? ` Este tramo suma k = ${paso().k}.` : ""}`;
  };
  const nombreTramo = (t: readonly [number, number]) =>
    `[${paso().a.slice(t[0], t[1]).map(num).join(", ")}]`;

  const cargar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    datos = texto;
    setElegidos([]);
    r.cargar(trazar(l.valores, l.k));
  };
  const lineas = () =>
    (escalera ? ESCALERA : codigo(modo())).map((l) => {
      const f: readonly FaseSumas[] | undefined =
        "fases" in l ? l.fases : undefined;
      return {
        texto: l.texto,
        activa: !r.espera() && (f?.includes(paso().fase) ?? false),
      };
    });

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For each={paso().datos} keyed={false}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <Show when={props.capitulo === "errores"}>
        <div
          role="group"
          aria-label="Variante del programa"
          class="flex flex-wrap gap-2"
        >
          <For each={MODOS}>
            {(m) => (
              <button
                type="button"
                aria-pressed={modo() === m.id ? "true" : "false"}
                class={modo() === m.id ? PRINCIPAL : BOTON}
                onClick={() => {
                  setModo(m.id);
                  flush();
                  cargar(datos);
                }}
              >
                {m.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <svg
        role="img"
        aria-label={`Valores ${paso().a.join(", ")}. Sumas acumuladas hasta la posición ${paso().q}: ${puntos()
          .map((p) => p.s)
          .join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={paso().a.map((v, k) => ({ v, k }))}>
          {(e) => {
            const leido = () => e.k < paso().q;
            const adentro = () => {
              const m = marcado();
              return m ? e.k >= m[0] && e.k < m[1] : false;
            };
            return (
              <g
                class={[
                  "transition-opacity duration-200",
                  leido() ? "" : "opacity-50",
                ]}
              >
                <text
                  x={xDe(e.k) + tramo() / 2}
                  y={12}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {e.k}
                </text>
                <rect
                  x={xDe(e.k) + 1.5}
                  y={18}
                  width={tramo() - 3}
                  height={38}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={adentro() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xDe(e.k) + tramo() / 2}
                  y={37}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[15px] font-semibold"
                >
                  {num(e.v)}
                </text>
              </g>
            );
          }}
        </For>

        <For each={hallados().map((p, k) => ({ p, k }))}>
          {(h) => (
            <rect
              x={xDe(h.p) + 3}
              y={59 + h.k * 6}
              width={Math.max(0, xDe(paso().q) - xDe(h.p) - 6)}
              height={4}
              rx="2"
              class="fill-gold"
            />
          )}
        </For>

        <line
          x1={xDe(0)}
          x2={xDe(n())}
          y1={yDe(0)}
          y2={yDe(0)}
          stroke-width="1"
          class="stroke-border"
        />
        <text
          x={xDe(0) - 8}
          y={yDe(0)}
          text-anchor="end"
          dominant-baseline="central"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          0
        </text>

        <Show when={paso().busca !== undefined}>
          <line
            x1={xDe(0)}
            x2={xDe(n())}
            y1={yDe(paso().busca!)}
            y2={yDe(paso().busca!)}
            stroke-width="1.5"
            stroke-dasharray="6 5"
            class="stroke-gold"
          />
          <line
            x1={xDe(paso().q)}
            x2={xDe(paso().q)}
            y1={yDe(paso().s)}
            y2={yDe(paso().busca!)}
            stroke-width="2.5"
            class="stroke-gold"
          />
          <text
            x={xDe(n()) + 4}
            y={yDe(paso().busca!) - 8}
            text-anchor="end"
            class="fill-foreground stroke-card font-mono text-[13px] font-semibold [paint-order:stroke] [stroke-width:4px]"
          >
            s − k = {num(paso().busca!)}
          </text>
        </Show>

        <polyline
          points={camino()}
          fill="none"
          stroke-width="2"
          class="stroke-foreground/60"
        />
        <For each={paso().sumas.map((_, q) => q)}>
          {(q) => {
            const s = () => paso().sumas[q]!;
            const visible = () => q <= paso().q;
            const elegido = () =>
              elegidos().includes(q) ||
              marcado()?.includes(q) ||
              hallados().includes(q);
            const tomar = (e: Event) => {
              e.preventDefault();
              tocar(q);
            };
            return (
              <Show when={visible()}>
                <g
                  role={tocable() ? "button" : undefined}
                  tabindex={tocable() ? 0 : undefined}
                  aria-label={tocable() ? `s[${q}] = ${num(s())}` : undefined}
                  onClick={(e) => tocable() && tomar(e)}
                  onKeyDown={(e) => {
                    if (tocable() && (e.key === "Enter" || e.key === " "))
                      tomar(e);
                  }}
                  class={tocable() ? "cursor-pointer focus-ring" : undefined}
                >
                  <Show when={tocable()}>
                    <circle
                      cx={xDe(q)}
                      cy={Math.min(ALTO - 21, yDe(s()))}
                      r={21}
                      class="fill-transparent"
                    />
                  </Show>
                  <circle
                    cx={xDe(q)}
                    cy={yDe(s())}
                    r={elegido() ? 8 : 6}
                    stroke-width="1.5"
                    class={
                      elegido()
                        ? "fill-gold stroke-foreground"
                        : "fill-card stroke-foreground"
                    }
                  />
                  <text
                    x={xDe(q)}
                    y={yDe(s()) - 13}
                    text-anchor="middle"
                    class="fill-foreground stroke-card font-mono text-[13px] font-semibold [paint-order:stroke] [stroke-width:4px]"
                  >
                    {num(s())}
                  </text>
                </g>
              </Show>
            );
          }}
        </For>
        <Vuelo x={() => xDe(paso().q)} y={() => yDe(paso().s)}>
          <circle r={13} fill="none" stroke-width="2" class="stroke-gold" />
        </Vuelo>
      </svg>

      <Show when={lectura()}>
        <p class="m-0 type-body-sm font-semibold">{lectura()}</p>
      </Show>

      <Show when={!escalera}>
        <div class="flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">
            {modo() === "conjunto"
              ? "veces: un conjunto"
              : "veces: suma → cuántas veces salió"}
          </span>
          <ul class="m-0 flex list-none flex-wrap gap-1.5 p-0 font-mono text-[14px]">
            <For each={paso().renglones}>
              {(f) => (
                <li
                  data-activa={f.clave === paso().busca ? "" : undefined}
                  class="escena-estacion rounded-lg px-2.5 py-1 font-semibold"
                >
                  {modo() === "conjunto"
                    ? num(f.clave)
                    : `${num(f.clave)}: ${f.dato}`}
                </li>
              )}
            </For>
          </ul>
          <p class="m-0 min-h-5 type-caption text-muted-foreground">
            {paso().tramos.length
              ? `Tramos: ${paso().tramos.map(nombreTramo).join(" · ")}`
              : "Aún no hay tramos."}
          </p>
        </div>
      </Show>

      <CampoDatos
        etiqueta="Valores / k"
        inicial={INICIAL}
        accion="Ejecutar"
        error={error}
        alEnviar={cargar}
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
