/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import {
  aporte,
  cifra,
  mismoConjunto,
  tamDe,
  trazarCrear,
  trazarMedida,
  trazarUniones,
  type PasoMedida,
  type PasoUnion,
  type Regla,
} from "@lib/study/escenas/potencial";
import { DISCRETO, Lateral, reducido } from "./comun";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { Dato, Relato, Vuelo, usarAncho, usarPasos } from "./alg-pasos";
import { Selector } from "./rec-partes";

export type Capitulo = "regla" | "crear" | "potencial" | "libre" | "medida";

const N = 8;

const CODIGO = [
  { texto: "función unir(etiqueta, x, y):" },
  { texto: "    a ← etiqueta[x]", fases: ["mira"] },
  { texto: "    b ← etiqueta[y]", fases: ["mira"] },
  { texto: "    si tam[a] < tam[b]:", fases: ["mira"] },
  { texto: "        intercambiar a y b", fases: ["mira"] },
  { texto: "    para cada z en miembros[b]:", fases: ["reescribe"] },
  { texto: "        etiqueta[z] ← a", fases: ["reescribe"] },
  { texto: "    tam[a] ← tam[a] + tam[b]", fases: ["reescribe"] },
];

const CODIGO_CREAR = [
  { texto: "función crear(x):", fases: [] },
  { texto: "    etiqueta[x] ← x", fases: ["crea"] },
  { texto: "    tam[x] ← 1", fases: ["crea"] },
  { texto: "# Φ sube en log₂(n / 1) = log₂ n", fases: ["crea"] },
];

const GUION: Record<
  Exclude<Capitulo, "crear" | "libre" | "medida">,
  { pares: [number, number][]; preguntarEn: number; sobre: "etiquetas" | "fi" }
> = {
  regla: {
    pares: [
      [0, 1],
      [2, 3],
      [0, 2],
      [4, 5],
      [0, 4],
    ],
    preguntarEn: 4,
    sobre: "etiquetas",
  },
  potencial: {
    pares: [
      [0, 1],
      [2, 3],
      [0, 2],
    ],
    preguntarEn: 2,
    sobre: "fi",
  },
};

const RETOS = [
  { id: "cuatro", texto: "Con la regla, haz que una unión reescriba 4." },
  {
    id: "doce",
    texto: "Con la regla, llega a 12 en total: es lo máximo con 8.",
  },
  { id: "error", texto: "Con el error, pasa de 24 en total." },
] as const;

const REGLAS: readonly { id: Regla; nombre: string }[] = [
  { id: "pequeno", nombre: "El más pequeño" },
  { id: "grande", nombre: "El más grande (el error)" },
];

const CELDA_ALTO = 66;
const HUECO = 6;

export function lugares(etiqueta: readonly number[], lienzo: number) {
  const columnas = lienzo >= 8 * 60 ? 8 : 4;
  const w = (lienzo - (columnas - 1) * HUECO) / columnas;
  const orden = etiqueta
    .map((e, x) => ({ e, x, primero: etiqueta.indexOf(e) }))
    .sort((a, b) => a.primero - b.primero || a.x - b.x);
  return {
    w,
    columnas,
    orden: orden.map((o, k) => ({
      x: o.x,
      px: (k % columnas) * (w + HUECO),
      py: Math.floor(k / columnas) * (CELDA_ALTO + HUECO),
      unido: orden[k + 1]?.e === o.e && (k + 1) % columnas !== 0,
    })),
  };
}

function Conjuntos(props: { capitulo: Exclude<Capitulo, "medida"> }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const libre = c === "libre";
  const conFi = c !== "regla";
  const [regla, setRegla] = createSignal<Regla>("pequeno");
  const [pares, setPares] = createSignal<
    readonly (readonly [number, number])[]
  >([]);
  const [elegido, setElegido] = createSignal<number>();
  const [error, setError] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const trazar = (): PasoUnion[] => {
    if (c === "crear") return trazarCrear(N, true);
    if (c === "libre")
      return trazarUniones(N, pares(), regla(), {
        conFi: true,
        apertura: "Toca dos elementos de conjuntos distintos para unirlos.",
      });
    const g = GUION[c];
    return trazarUniones(N, g.pares, "pequeno", {
      preguntarEn: g.preguntarEn,
      sobre: g.sobre,
      conFi,
    });
  };

  const r = usarPasos<PasoUnion>(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;
  const geo = createMemo(() => lugares(paso().etiqueta, lienzo()));
  const filas = () => Math.ceil(N / geo().columnas);
  const alto = () => filas() * (CELDA_ALTO + HUECO);
  const ids = createMemo(() => paso().etiqueta.map((_, x) => x));
  const sitio = (x: number) => geo().orden.find((o) => o.x === x);
  const conjuntos = () => new Set(paso().etiqueta).size;

  const lograr = (id: string) => {
    if (!logrados().has(id)) setLogrados(new Set([...logrados(), id]));
  };
  const revisar = () => {
    const pasos = r.pasos();
    const reales = pasos.filter((p) => p.real !== undefined);
    const total = pasos.at(-1)!.total;
    if (regla() === "pequeno") {
      if (reales.some((p) => p.real === 4)) lograr("cuatro");
      if (total === 12) lograr("doce");
    } else if (total > 24) lograr("error");
  };
  const tocar = (x: number) => {
    if (!libre) return;
    const y = elegido();
    if (y === undefined) {
      setError("");
      setElegido(x);
      return;
    }
    setElegido(undefined);
    if (x === y) return;
    if (mismoConjunto(r.pasos().at(-1)!.etiqueta, x, y)) {
      setError("Esos dos ya están en el mismo conjunto. Elige otro par.");
      return;
    }
    setError("");
    setPares([...pares(), [y, x]]);
    flush();
    r.cargar(trazar());
    flush();
    r.irA(r.pasos().length - 1);
    revisar();
  };
  const reiniciar = () => {
    setPares([]);
    flush();
    setElegido(undefined);
    setError("");
    r.cargar(trazar());
  };

  const clicable = () => libre;
  const enFoco = (x: number) =>
    x === elegido() || paso().foco.includes(x) || paso().reescritos.includes(x);

  const codigo = c === "crear" ? CODIGO_CREAR : CODIGO;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre={c === "crear" ? "Costo real" : "Reescritas"}
          valor={paso().real?.toString() ?? "·"}
          activa={paso().real !== undefined}
        />
        <Show
          when={conFi}
          fallback={<Dato nombre="Total" valor={String(paso().total)} />}
        >
          <Dato nombre="Φ" valor={cifra(paso().fi)} />
          <Dato
            nombre="Amortizado"
            valor={
              paso().amortizado === undefined ? "·" : cifra(paso().amortizado!)
            }
          />
        </Show>
        <Show when={c === "libre" || c === "regla"}>
          <Dato
            nombre={c === "libre" ? "Total, tope 24" : "Conjuntos"}
            valor={String(c === "libre" ? paso().total : conjuntos())}
          />
        </Show>
      </div>

      <svg
        role="group"
        aria-label={`${paso().etiqueta.length} elementos en ${conjuntos()} conjuntos.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={geo().orden.filter((o) => o.unido)}>
          {(o) => (
            <rect
              x={o.px + geo().w - 1}
              y={o.py + CELDA_ALTO / 2 - 3}
              width={HUECO + 2}
              height={6}
              class="fill-foreground/40"
            />
          )}
        </For>
        <For each={ids()}>
          {(x) => {
            const etiqueta = () => paso().etiqueta[x]!;
            const tam = () => tamDe(paso().etiqueta, x);
            const parte = () => aporte(paso().etiqueta, x, N) / Math.log2(N);
            return (
              <Vuelo x={() => sitio(x)?.px ?? 0} y={() => sitio(x)?.py ?? 0}>
                <g
                  role={clicable() ? "button" : undefined}
                  tabindex={clicable() ? 0 : undefined}
                  aria-label={
                    clicable()
                      ? `Elemento ${x}, etiqueta ${etiqueta()}, conjunto de tamaño ${tam()}`
                      : undefined
                  }
                  aria-pressed={
                    clicable()
                      ? elegido() === x
                        ? "true"
                        : "false"
                      : undefined
                  }
                  onClick={() => tocar(x)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      tocar(x);
                    }
                  }}
                  class={clicable() ? "cursor-pointer focus-ring" : undefined}
                >
                  <rect
                    width={geo().w}
                    height={CELDA_ALTO}
                    rx="10"
                    stroke-width="1.5"
                    data-foco={enFoco(x) ? "" : undefined}
                    data-elegible={clicable() ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={8}
                    y={16}
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    x{x}
                  </text>
                  <text
                    x={geo().w / 2}
                    y={32}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[20px] font-semibold"
                  >
                    {etiqueta()}
                  </text>
                  <Show when={conFi}>
                    <rect
                      x={6}
                      y={CELDA_ALTO - 11}
                      width={Math.max(0, (geo().w - 12) * parte())}
                      height={5}
                      rx="2.5"
                      class="fill-foreground/50 transition-[width] duration-300"
                    />
                  </Show>
                </g>
              </Vuelo>
            );
          }}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        El número grande es la etiqueta que guarda cada elemento; x0 a x7 son
        los elementos. Los unidos por una raya están en el mismo conjunto.
        <Show when={conFi}> La barra es lo que el elemento aporta a Φ.</Show>
      </p>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-3">
          <Selector
            etiqueta="Al unir, reescribir el conjunto"
            opciones={REGLAS}
            valor={regla}
            alElegir={(v) => {
              setRegla(v);
              flush();
              reiniciar();
            }}
          />
          <Show when={error()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {error()}
            </p>
          </Show>
          <ul class="m-0 flex list-none flex-col gap-1.5 p-0 type-body-sm">
            <For each={RETOS}>
              {(t) => (
                <li class="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    class={
                      logrados().has(t.id)
                        ? "text-gold-text"
                        : "text-muted-foreground"
                    }
                  >
                    {logrados().has(t.id) ? "✓" : "○"}
                  </span>
                  <span>
                    {t.texto}
                    <span class="sr-only">
                      {logrados().has(t.id) ? " Logrado." : " Pendiente."}
                    </span>
                  </span>
                </li>
              )}
            </For>
          </ul>
          <button
            type="button"
            class={`${DISCRETO} self-start`}
            onClick={reiniciar}
          >
            Separar todo
          </button>
        </div>
      </Show>

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          codigo.map((l) => ({
            texto: l.texto,
            activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
          }))
        }
      >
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

const TOPES = [
  { id: "64", nombre: "Hasta 64" },
  { id: "256", nombre: "Hasta 256" },
  { id: "1024", nombre: "Hasta 1024" },
];

const CODIGO_MEDIDA = [
  "# con la regla: mitades iguales, nivel por nivel",
  "para t en 1, 2, 4, … < n:",
  "    unir cada bloque de t con el siguiente",
  "# sin la regla: uno a uno, reescribiendo el grande",
  "para i desde 1 hasta n − 1:",
  "    unir(0, i)",
];

function Medicion() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [tope, setTope] = createSignal("256");
  const r = usarPasos<PasoMedida>(
    () => raiz,
    () => trazarMedida(256),
  );
  const paso = r.paso;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();

  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: "linea",
      marcas: p.marcas,
      ejeX: "n, elementos",
      ejeY: "etiquetas reescritas",
      compacto: true,
      hasta: p.hasta,
      series: [
        { nombre: "Sin la regla", valores: p.sinRegla, tono: "base" },
        { nombre: "Con la regla", valores: p.regla, tono: "heroe" },
        { nombre: "n log₂ n", valores: p.referencia, tono: "referencia" },
      ],
    };
  });

  let pintada: unknown;
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      const m = medida();
      const clave = r.pasos();
      return [g, m, clave] as const;
    },
    (next) => {
      if (!next) return;
      const [g, m, clave] = next;
      g.pintar(m, clave !== pintada, !reducido());
      pintada = clave;
    },
  );

  onSettled(() => {
    if (!lienzo) return;
    const nodo = lienzo;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(nodo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(nodo));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });

  const k = () => paso().hasta - 1;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={String(paso().marcas[k()])} />
        <Dato nombre="Con la regla" valor={String(paso().regla[k()])} activa />
        <Dato nombre="Sin la regla" valor={String(paso().sinRegla[k()])} />
      </div>
      <div
        ref={lienzo}
        role="img"
        aria-label={`Etiquetas reescritas según n. Con n = ${paso().marcas[k()]}, ${paso().regla[k()]} con la regla y ${paso().sinRegla[k()]} sin ella.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <p class="m-0 type-caption text-muted-foreground">
        Cada punto ejecuta la secuencia más dura sobre la estructura real.
      </p>
      <Selector
        etiqueta="Medir"
        opciones={TOPES}
        valor={tope}
        alElegir={(v) => {
          setTope(v);
          r.cargar(trazarMedida(Number(v)));
        }}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO_MEDIDA.map((texto) => ({
            texto,
            activa: !r.espera() && !texto.startsWith("#"),
          }))
        }
      >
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

export default function EscenaUniones(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo !== "medida" && props.capitulo}
      keyed
      fallback={<Medicion />}
    >
      {(c) => <Conjuntos capitulo={c} />}
    </Show>
  );
}
