/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  leerBusqueda,
  trazarKmp,
  trazarObvio,
  type FaseBusqueda,
  type PasoBusqueda,
  type VarianteKmp,
} from "@lib/study/escenas/cadenas";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import {
  CASILLA_ALTO,
  Casilla,
  letras,
  type TonoCasilla,
} from "./cadenas-partes";

export type Capitulo =
  "obvio" | "peor" | "kmp" | "error" | "potencial" | "flujo";

type Linea = { texto: string; fases?: readonly FaseBusqueda[] };

const OBVIO: Linea[] = [
  { texto: "para s desde 0 hasta n − m:", fases: ["inicio"] },
  { texto: "    k ← 0", fases: ["inicio"] },
  { texto: "    mientras k < m y t[s + k] = p[k]:", fases: ["compara"] },
  { texto: "        k ← k + 1", fases: ["compara"] },
  { texto: "    si k = m: anotar la posición s", fases: ["anota"] },
];

const kmp = (v: VarianteKmp): Linea[] => [
  { texto: "función kmp(t, p, f):" },
  { texto: "    j ← 0", fases: ["inicio"] },
  { texto: "    para i desde 0 hasta longitud(t) − 1:" },
  { texto: "        mientras j > 0 y t[i] ≠ p[j]:", fases: ["falla"] },
  {
    texto:
      v === "reinicia-al-fallar"
        ? "            j ← 0                  # error"
        : "            j ← f[j − 1]           # desliza",
    fases: ["cae"],
  },
  { texto: "        si t[i] = p[j]:", fases: ["sube", "cero"] },
  { texto: "            j ← j + 1", fases: ["sube"] },
  { texto: "        si j = longitud(p):", fases: ["anota"] },
  { texto: "            anotar la posición i − j + 1", fases: ["anota"] },
  {
    texto:
      v === "reinicia-al-encontrar"
        ? "            j ← 0                  # error"
        : "            j ← f[j − 1]           # solapes",
    fases: ["sigue"],
  },
];

const INICIAL: Record<Capitulo, string> = {
  obvio: "abcababcabd, abcabd",
  peor: "aaaaaaaaaaaaaaaaaaaa, aaab",
  kmp: "abcababcabd, abcabd",
  error: "aaabaaab, aab",
  potencial: "aaabaaabaaabaaab, aaaa",
  flujo: "abcababcabd, abcabd",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  obvio: [
    { nombre: "abracadabra", texto: "abracadabra, abra" },
    { nombre: "Sin aparición", texto: "banana, nab" },
  ],
  peor: [
    { nombre: "Casi igual", texto: "abababababababababab, ababb" },
    { nombre: "Fácil", texto: "abcdefghijklmnopqrst, xyz" },
  ],
  kmp: [
    { nombre: "abracadabra", texto: "abracadabra, abra" },
    { nombre: "ababd", texto: "ababcabcabababd, ababd" },
    { nombre: "El peor caso", texto: "aaaaaaaaaaaaaaaaaaaa, aaab" },
  ],
  error: [
    { nombre: "Solapes", texto: "aaaaa, aa" },
    { nombre: "abab", texto: "abababab, abab" },
  ],
  potencial: [
    { nombre: "El peor caso", texto: "aaaaaaaaaaaaaaaaaaaa, aaab" },
    { nombre: "Nunca coincide", texto: "bbbbbbbbbbbb, a" },
  ],
  flujo: [{ nombre: "Solapes", texto: "aaaaaa, aa" }],
};

const VARIANTES: { id: VarianteKmp; nombre: string }[] = [
  { id: "correcta", nombre: "Correcto" },
  { id: "reinicia-al-fallar", nombre: "Al fallar, j ← 0" },
  { id: "reinicia-al-encontrar", nombre: "Al encontrar, j ← 0" },
];

const ALTO = 232;
const Y_TEXTO = 18;
const Y_PATRON = 74;
const Y_TABLA = 124;
const Y_FLECHA = 132;
const Y_BASE = 226;
const POR_LECTURA = 5;
const CELDA_MAX = 44;

function trazar(c: Capitulo, t: string, p: string, v: VarianteKmp) {
  if (c === "obvio") return trazarObvio(t, p, "letra", true);
  if (c === "peor") return trazarObvio(t, p, "posicion", true);
  return trazarKmp(t, p, c === "error" ? v : "correcta", c === "kmp");
}

export default function EscenaDeslizar(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [variante, setVariante] = createSignal<VarianteKmp>(
    c === "error" ? "reinicia-al-fallar" : "correcta",
  );
  const primero = leerBusqueda(INICIAL[c]);
  const [datos, setDatos] = createSignal(
    primero.ok ? { t: primero.t, p: primero.p } : { t: "ab", p: "a" },
  );
  const r = usarPasos<PasoBusqueda>(
    () => raiz,
    () => trazar(c, datos().t, datos().p, variante()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().t.length;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / n()));
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const conTabla = () => paso().f.length > 0;
  const enFlujo = c === "flujo";
  const comparando = () => !["inicio", "fin"].includes(paso().fase);
  const estrecho = () => celda() < 22;

  const enviar = (texto: string) => {
    const l = leerBusqueda(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setDatos({ t: l.t, p: l.p });
    r.cargar(trazar(c, l.t, l.p, variante()));
  };
  const elegir = (v: VarianteKmp) => {
    setVariante(v);
    r.cargar(trazar(c, datos().t, datos().p, v));
  };

  const codigo = () =>
    c === "obvio" || c === "peor" ? OBVIO : kmp(variante());
  const lineas = () =>
    codigo().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  const letraTexto = (k: number, v: string) => {
    if (!enFlujo) return v;
    if (k === paso().i && paso().fase !== "fin") return v;
    return k < paso().i || paso().fase === "fin" ? "·" : "?";
  };
  const tonoTexto = (k: number): TonoCasilla =>
    comparando() && k === paso().i ? "foco" : undefined;
  const tonoPatron = (k: number): TonoCasilla => {
    const p = paso();
    if (!comparando()) return undefined;
    const mira = p.i - p.s;
    if (k === mira && p.marca === "distinta") return "mal";
    if (k === mira && p.marca === "igual") return "foco";
    return k < p.j ? "elegible" : undefined;
  };

  const curva = createMemo(() => {
    const todos = r.pasos();
    const total = Math.max(1, todos.length - 1);
    const alto = 54 / Math.max(1, ...todos.map((p) => p.j));
    return todos
      .slice(0, r.i() + 1)
      .map(
        (p, q) =>
          `${(q / total) * (lienzo() - 18) + 14},${Y_BASE - p.j * alto}`,
      )
      .join(" ");
  });

  const apariciones = () =>
    paso().apariciones.length
      ? `Aparece en: ${paso().apariciones.join(", ")}.`
      : "Aún no aparece.";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Show when={c === "obvio" || c === "peor"}>
          <Dato nombre="Posición s" valor={String(paso().s)} />
          <Dato nombre="Letras iguales k" valor={String(paso().j)} />
          <Dato
            nombre="Comparaciones"
            valor={String(paso().comparaciones)}
            activa
          />
          <Dato nombre="Vueltas atrás" valor={String(paso().retrocesos)} />
        </Show>
        <Show when={c === "kmp" || c === "error"}>
          <Dato nombre="i" valor={String(paso().i)} />
          <Dato nombre="j" valor={String(paso().j)} activa />
          <Dato
            nombre="Mayor prefijo que acaba en i"
            valor={paso().mayorPrefijo?.toString() ?? "—"}
          />
          <Dato
            nombre="¿Coinciden?"
            valor={
              paso().mayorPrefijo === undefined
                ? "—"
                : paso().mayorPrefijo === paso().j
                  ? "Sí"
                  : "No"
            }
          />
        </Show>
        <Show when={c === "potencial"}>
          <Dato nombre="Subidas de j" valor={String(paso().subidas)} />
          <Dato nombre="Bajadas de j" valor={String(paso().bajadas)} activa />
          <Dato nombre="Comparaciones" valor={String(paso().comparaciones)} />
          <Dato nombre="2n" valor={String(2 * n())} />
        </Show>
        <Show when={enFlujo}>
          <Dato nombre="i" valor={String(paso().i)} />
          <Dato nombre="Lo que recuerda: j" valor={String(paso().j)} activa />
        </Show>
      </div>

      <Show when={c === "error"}>
        <div
          class="flex flex-wrap gap-2"
          role="group"
          aria-label="Versión del algoritmo"
        >
          <For each={VARIANTES}>
            {(v) => (
              <button
                type="button"
                aria-pressed={variante() === v.id ? "true" : "false"}
                class={variante() === v.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(v.id)}
              >
                {v.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <svg
        role="img"
        aria-label={`Texto de ${n()} letras con el patrón ${paso().p} colocado en la posición ${paso().s}. Lectura en la letra ${paso().i}. ${apariciones()}`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={letras(paso().t)}>
          {(v, k) => (
            <>
              <Show when={!estrecho() || k % 5 === 0}>
                <text
                  x={xDe(k) + celda() / 2}
                  y={12}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {k}
                </text>
              </Show>
              <Casilla
                x={xDe(k)}
                y={Y_TEXTO}
                w={celda()}
                letra={letraTexto(k, v())}
                tono={tonoTexto(k)}
              />
            </>
          )}
        </For>

        <For each={paso().apariciones}>
          {(s) => (
            <circle
              cx={xDe(s) + celda() / 2}
              cy={Y_TEXTO + CASILLA_ALTO + 5}
              r="3"
              class="fill-gold"
            />
          )}
        </For>

        <Vuelo x={() => xDe(paso().s)} y={() => 0}>
          <For keyed={false} each={letras(paso().p)}>
            {(v, k) => (
              <Show when={paso().s + k < n()}>
                <Casilla
                  x={k * celda()}
                  y={Y_PATRON}
                  w={celda()}
                  letra={v()}
                  tono={tonoPatron(k)}
                />
                <Show when={conTabla()}>
                  <text
                    x={k * celda() + celda() / 2}
                    y={Y_TABLA}
                    text-anchor="middle"
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {paso().f[k]}
                  </text>
                </Show>
              </Show>
            )}
          </For>
        </Vuelo>

        <Show when={comparando()}>
          <Vuelo x={() => xDe(paso().i) + celda() / 2} y={() => 0}>
            <Show when={paso().marca}>
              <text
                y={Y_TEXTO + CASILLA_ALTO + 15}
                text-anchor="middle"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                {paso().marca === "igual" ? "=" : "≠"}
              </text>
            </Show>
            <path
              d={`M0 ${Y_FLECHA} L7 ${Y_FLECHA + 11} L-7 ${Y_FLECHA + 11} Z`}
              class="fill-gold"
            />
            <text
              y={Y_FLECHA + 26}
              text-anchor="middle"
              class="fill-foreground font-mono text-[14px] font-semibold"
            >
              i
            </text>
          </Vuelo>
        </Show>

        <Show
          when={c === "potencial"}
          fallback={
            <For keyed={false} each={paso().lecturas}>
              {(v, k) => (
                <Show when={v() > 0}>
                  <rect
                    x={xDe(k) + 2}
                    y={Y_BASE - v() * POR_LECTURA}
                    width={Math.max(2, celda() - 4)}
                    height={v() * POR_LECTURA}
                    rx="2"
                    class="fill-foreground/35"
                  />
                  <text
                    x={xDe(k) + celda() / 2}
                    y={Y_BASE - v() * POR_LECTURA - 3}
                    text-anchor="middle"
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {v()}
                  </text>
                </Show>
              )}
            </For>
          }
        >
          <text
            x={0}
            y={Y_BASE - 44}
            class="fill-muted-foreground font-mono text-[13px]"
          >
            j
          </text>
          <line
            x1={14}
            x2={lienzo() - 4}
            y1={Y_BASE}
            y2={Y_BASE}
            stroke-width="1"
            class="stroke-border"
          />
          <polyline
            points={curva()}
            fill="none"
            stroke-width="2"
            stroke-linejoin="round"
            class="stroke-gold"
          />
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        {apariciones()}{" "}
        {c === "potencial"
          ? "La línea es el valor de j en cada paso."
          : enFlujo
            ? "Solo existe la letra de i: las pasadas ya se fueron y las siguientes no han llegado."
            : "Las barras cuentan las veces que se leyó cada letra."}
        {conTabla() && !enFlujo ? " Bajo el patrón va su tabla f." : ""}
      </p>

      <CampoDatos
        etiqueta="Tu texto y tu patrón, separados por una coma"
        inicial={INICIAL[c]}
        accion="Buscar"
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
