/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
} from "solid-js";
import {
  FUERA_MAXIMO,
  LECTURAS,
  PIXEL,
  TAMANOS,
  arrayDeValores,
  arrayDelEstudiante,
  direccionPixel,
  guionFuera,
  guionLeer,
  guionLista,
  guionReferencias,
  guionRejilla,
  guionSinLongitud,
  guionTira,
  pasosFuera,
  pasosLectura,
  pasosPixel,
  type Cinta,
  type FaseMemoria,
  type FilaAcceso,
  type PasoMemoria,
  type Pieza,
  type Programa,
  type Rejilla,
  type Salto,
  type Tipo,
} from "@lib/study/escenas/arrays";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";

export type Capitulo =
  | "tira"
  | "leer"
  | "libre"
  | "rejilla"
  | "fuera"
  | "lista"
  | "referencias"
  | "sin-longitud";

const GUIONES: Record<Exclude<Capitulo, "libre">, () => PasoMemoria[]> = {
  tira: guionTira,
  leer: guionLeer,
  rejilla: guionRejilla,
  fuera: guionFuera,
  lista: guionLista,
  referencias: guionReferencias,
  "sin-longitud": guionSinLongitud,
};

type Linea = { texto: string; fases?: readonly FaseMemoria[] };

const CODIGO: Record<Programa, readonly Linea[]> = {
  leer: [
    { texto: "función leer(a, i):" },
    { texto: "    distancia ← i × tamaño", fases: ["multiplica"] },
    { texto: "    dirección ← base + distancia", fases: ["suma"] },
    { texto: "    devolver memoria[dirección]", fases: ["lee"] },
  ],
  rejilla: [
    { texto: "función píxel(f, c):" },
    { texto: "    saltadas ← f × columnas", fases: ["fila"] },
    { texto: "    posición ← saltadas + c", fases: ["columna"] },
    { texto: "    distancia ← posición × 4", fases: ["bytes"] },
    { texto: "    devolver base + distancia", fases: ["direccion"] },
  ],
  c: [
    { texto: "función leer(a, i):  # en C" },
    { texto: "    dirección ← base + i × tamaño", fases: ["suma"] },
    { texto: "    devolver memoria[dirección]", fases: ["lee"] },
  ],
  rust: [
    { texto: "función leer(a, i):  # en Rust" },
    { texto: "    si i ≥ longitud:", fases: ["compara", "detiene"] },
    { texto: "        detener el programa", fases: ["detiene"] },
    { texto: "    dirección ← base + i × tamaño", fases: ["suma"] },
    { texto: "    devolver memoria[dirección]", fases: ["lee"] },
  ],
  lista: [
    { texto: "función leer(cabeza, i):  # lista" },
    { texto: "    nodo ← cabeza" },
    { texto: "    repetir i veces:" },
    { texto: "        nodo ← nodo.siguiente", fases: ["salta"] },
    { texto: "    devolver nodo.valor" },
  ],
  linea: [
    { texto: "función leer(a, i):  # palabras seguidas" },
    { texto: "    dirección ← base + i × ¿tamaño?", fases: ["mira"] },
    { texto: "    devolver memoria[dirección]", fases: ["lee", "cae-mal"] },
  ],
  referencias: [
    { texto: "función leer(a, i):  # con referencias" },
    { texto: "    celda ← base + i × 8", fases: ["suma"] },
    { texto: "    referencia ← memoria[celda]", fases: ["suma"] },
    { texto: "    devolver memoria[referencia]", fases: ["sigue"] },
  ],
};

const RETOS = [
  { id: "cero", texto: "Lee a[0]: la cuenta debe dar la base." },
  {
    id: "lejos",
    texto: "Lee una posición mayor que 500.000 y mira sus operaciones.",
  },
  { id: "tipo", texto: "Lee la misma posición con los dos tipos." },
  {
    id: "diez-mil",
    texto: "Con f64 y base 2000, consigue la dirección 10.000.",
  },
] as const;

const RETOS_FUERA = [
  {
    id: "saldo",
    texto: "Haz que C lea el saldo, que vive en la dirección 1200.",
  },
  {
    id: "dentro",
    texto: "Lee una posición válida en Rust: la comprobación pasa.",
  },
  { id: "para", texto: "Pide esa misma lectura del saldo en Rust." },
] as const;

const mil = (n: number) => n.toLocaleString("es");

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

const ANCHO = 760;
const ANGOSTO = 340;
const alturaDe = (angosto: boolean) => (angosto ? 62 : 88);
const arcoDe = (angosto: boolean) => (angosto ? 78 : 104);
const TITULO = 24;
const PIE = 42;
const MEDIO_GLIFO = 3.6;

interface Lugar {
  x: number;
  y: number;
  w: number;
  pieza: Pieza;
}

function disponer(cintas: readonly Cinta[], ancho: number, angosto: boolean) {
  const ALTO = alturaDe(angosto);
  const ARCO = arcoDe(angosto);
  const lugares = new Map<string, Lugar>();
  const titulos: { texto: string; y: number }[] = [];
  const rieles: number[] = [];
  let y = 0;
  for (const cinta of cintas) {
    if (cinta.titulo) {
      titulos.push({ texto: cinta.titulo, y: y + 14 });
      y += TITULO;
    }
    y += ARCO;
    const ancho_pliegue = (p: Pieza) =>
      p.mini ? (angosto ? 10 : 16) : angosto ? 80 : 164;
    const pliegues = cinta.piezas.filter((p) => p.pliegue);
    const fijo = pliegues.reduce((s, p) => s + ancho_pliegue(p), 0);
    const bytes = cinta.piezas.reduce((s, p) => s + p.bytes, 0);
    const finas = cinta.piezas.some((p) => p.letras || p.bytes === 1);
    const tope = finas ? (angosto ? 21 : 42) : angosto ? 12 : 19;
    const unidad = Math.min(tope, (ancho - fijo) / bytes);
    let x = (ancho - fijo - unidad * bytes) / 2;
    for (const pieza of cinta.piezas) {
      const w = pieza.pliegue ? ancho_pliegue(pieza) : pieza.bytes * unidad;
      lugares.set(pieza.id, { x, y, w, pieza });
      x += w;
    }
    rieles.push(y + ALTO / 2);
    y += ALTO + PIE;
  }
  return { lugares, titulos, rieles, alto: y };
}

const dentro = (l: Lugar, ancho: number, texto: string) => {
  const medio = texto.length * MEDIO_GLIFO;
  const centro = Math.min(ancho - medio, Math.max(medio, l.x + l.w / 2));
  return centro - l.x;
};

const zigzag = (w: number, alto: number) => {
  const paso = alto / 6;
  const borde = (x: number, d: number) =>
    `M${x} 0 ` +
    Array.from(
      { length: 6 },
      (_, k) => `L${x + (k % 2 ? d : -d)} ${(k + 1) * paso}`,
    ).join(" ");
  return `${borde(6, 4)} ${borde(w - 6, -4)}`;
};

const partir = (texto: string, largo: number) => {
  const lineas: string[] = [];
  for (const palabra of texto.split(" ")) {
    const ultima = lineas.at(-1);
    if (ultima !== undefined && (ultima + " " + palabra).length <= largo)
      lineas[lineas.length - 1] = `${ultima} ${palabra}`;
    else lineas.push(palabra);
  }
  return lineas;
};

function Celda(props: {
  lugar: () => Lugar | undefined;
  ancho: () => number;
  angosto: () => boolean;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => {
      const l = props.lugar();
      return l && { x: l.x, y: l.y };
    },
    (d, antes) => {
      if (!el || !d) return;
      if (!antes || reducido()) {
        gsap.set(el, { x: d.x, y: d.y });
        if (!antes && !reducido())
          gsap.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: 0.3, ease: "power2.out" },
          );
      } else
        gsap.to(el, {
          x: d.x,
          y: d.y,
          opacity: 1,
          duration: 0.5,
          ease: "power2.inOut",
        });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const p = () => props.lugar()?.pieza;
  const w = () => props.lugar()?.w ?? 0;
  const ALTO = () => alturaDe(props.angosto());
  const tono = () => p()?.tono ?? "normal";
  const dir = () => {
    const pieza = p();
    if (pieza?.dir === undefined) return undefined;
    const texto = mil(pieza.dir);
    if (pieza.bytes === 1) return pieza.dir % 4 === 0 ? texto : undefined;
    const cabe = texto.length * 7.4 <= w();
    return cabe || tono() === "foco" || pieza.id === "c0" ? texto : undefined;
  };
  const rotulo = () => {
    const pieza = p();
    if (!pieza?.rotulo) return undefined;
    const corto = props.angosto()
      ? pieza.rotulo.replace("nodo ", "n")
      : pieza.rotulo;
    return corto.length * 7 <= w() + 8 || tono() !== "normal"
      ? corto
      : undefined;
  };
  const texto = (t: string) => {
    const l = props.lugar();
    return l ? dentro(l, props.ancho(), t) : 0;
  };
  const relleno = () =>
    ({
      normal: "",
      foco: "",
      ajena: "fill-muted/40 stroke-muted-foreground/60",
      error: "fill-destructive/15 stroke-destructive",
    })[tono()];
  const tamanoValor = () => {
    const largo = p()?.valor?.length ?? 0;
    if (w() / Math.max(1, largo) < 10) return "text-[12px]";
    return props.angosto() ? "text-[17px]" : "text-[22px]";
  };
  return (
    <g ref={el} class="text-foreground">
      <Show
        when={p()?.pliegue}
        fallback={
          <>
            <rect
              x="1"
              width={Math.max(2, w() - 2)}
              height={ALTO()}
              rx="7"
              stroke-width="1.5"
              stroke-dasharray={tono() === "ajena" ? "4 3" : undefined}
              data-foco={tono() === "foco" ? "" : undefined}
              class={[
                "escena-cubeta transition-colors duration-200",
                relleno(),
              ]}
            />
            <Show when={!p()?.letras && (p()?.bytes ?? 0) > 1}>
              <For
                each={Array.from(
                  { length: (p()?.bytes ?? 1) - 1 },
                  (_, k) => k + 1,
                )}
              >
                {(k) => (
                  <line
                    x1={(k * w()) / (p()?.bytes ?? 1)}
                    x2={(k * w()) / (p()?.bytes ?? 1)}
                    y1={ALTO() - 7}
                    y2={ALTO() - 1}
                    class="stroke-border"
                  />
                )}
              </For>
            </Show>
            <Show when={p()?.letras}>
              {(letras) => (
                <For each={[...letras()]} keyed={false}>
                  {(letra, k) => {
                    const u = () => w() / letras().length;
                    return (
                      <>
                        <Show when={p()?.byteFoco === k}>
                          <rect
                            x={k * u() + 1}
                            y="1"
                            width={u() - 2}
                            height={ALTO() - 2}
                            rx="4"
                            stroke-width="1.5"
                            data-foco=""
                            class="escena-cubeta"
                          />
                        </Show>
                        <Show when={k > 0}>
                          <line
                            x1={k * u()}
                            x2={k * u()}
                            y1={ALTO() - 7}
                            y2={ALTO() - 1}
                            class="stroke-border"
                          />
                        </Show>
                        <text
                          x={k * u() + u() / 2}
                          y={ALTO() / 2}
                          text-anchor="middle"
                          dominant-baseline="central"
                          class={[
                            "fill-current font-mono font-semibold",
                            props.angosto() ? "text-[15px]" : "text-[20px]",
                          ]}
                        >
                          {letra()}
                        </text>
                      </>
                    );
                  }}
                </For>
              )}
            </Show>
            <Show when={p()?.valor}>
              {(v) => (
                <text
                  x={w() / 2}
                  y={ALTO() / 2 - 3}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "fill-current font-mono font-semibold",
                    tamanoValor(),
                  ]}
                >
                  {v()}
                </text>
              )}
            </Show>
            <Show when={dir()}>
              {(d) => (
                <text
                  x={texto(d())}
                  y={ALTO() + 15}
                  text-anchor="middle"
                  class={[
                    "font-mono text-[12px]",
                    tono() === "foco"
                      ? "fill-foreground font-semibold"
                      : "fill-muted-foreground",
                  ]}
                >
                  {d()}
                </text>
              )}
            </Show>
            <Show when={rotulo()}>
              {(t) => (
                <text
                  x={texto(t())}
                  y={ALTO() + 33}
                  text-anchor="middle"
                  class={[
                    "text-[13px]",
                    tono() === "error"
                      ? "fill-destructive font-semibold"
                      : tono() === "foco"
                        ? "fill-foreground font-semibold"
                        : "fill-muted-foreground",
                  ]}
                >
                  {t()}
                </text>
              )}
            </Show>
          </>
        }
      >
        {(pliegue) => (
          <Show
            when={!p()?.mini}
            fallback={
              <line
                x1="2"
                x2={w() - 2}
                y1={ALTO() / 2}
                y2={ALTO() / 2}
                stroke-dasharray="2 3"
                class="stroke-muted-foreground"
              />
            }
          >
            <path
              d={zigzag(w(), ALTO())}
              fill="none"
              stroke-width="1.5"
              class="stroke-muted-foreground"
            />
            <For each={partir(pliegue(), props.angosto() ? 11 : 22)}>
              {(l, k) => (
                <text
                  x={w() / 2}
                  y={
                    ALTO() / 2 +
                    (k() -
                      (partir(pliegue(), props.angosto() ? 11 : 22).length -
                        1) /
                        2) *
                      15
                  }
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground text-[12px]"
                >
                  {l}
                </text>
              )}
            </For>
          </Show>
        )}
      </Show>
    </g>
  );
}

const SALTO = 0.55;

function Arco(props: { salto: Salto; de: Lugar; a: Lugar; angosto: boolean }) {
  const ALTO = alturaDe(props.angosto);
  const ARCO = arcoDe(props.angosto);
  let linea: SVGPathElement | undefined;
  let punto: SVGCircleElement | undefined;
  const x1 = props.de.x + props.de.w / 2;
  const x2 = props.a.x + props.a.w / 2;
  const misma = props.de.y === props.a.y;
  const alto = Math.max(26, Math.min(ARCO - 6, Math.abs(x2 - x1) / 2.4));
  const d = misma
    ? `M${x1} ${props.de.y - 2} C${x1} ${props.de.y - alto} ${x2} ${props.a.y - alto} ${x2} ${props.a.y - 2}`
    : `M${x1} ${props.de.y + ALTO + 2} C${x1} ${props.de.y + ALTO + 60} ${x2} ${props.a.y - 60} ${x2} ${props.a.y - 2}`;
  const color =
    props.salto.tono === "error"
      ? "destructive"
      : props.salto.vivo
        ? "gold"
        : "muted";
  const orden = /^l(\d+)$/.exec(props.salto.id)?.[1];
  onSettled(() => {
    if (!linea || !punto || !props.salto.vivo || reducido()) return;
    const largo = linea.getTotalLength();
    const dibujo = { t: 0 };
    gsap.set(linea, { strokeDasharray: largo, strokeDashoffset: largo });
    gsap.to(dibujo, {
      t: 1,
      delay: 0.2 + Number(orden ?? 0) * (SALTO * 0.75),
      duration: SALTO,
      ease: "power1.inOut",
      onStart: () => punto?.setAttribute("opacity", "1"),
      onUpdate: () => {
        if (!linea || !punto) return;
        const q = linea.getPointAtLength(dibujo.t * largo);
        punto.setAttribute("cx", String(q.x));
        punto.setAttribute("cy", String(q.y));
        linea.style.strokeDashoffset = String(largo * (1 - dibujo.t));
      },
      onComplete: () => punto?.setAttribute("opacity", "0"),
    });
  });
  return (
    <g
      class={
        color === "gold"
          ? "text-gold"
          : color === "destructive"
            ? "text-destructive"
            : "text-muted-foreground"
      }
    >
      <path
        ref={linea}
        d={d}
        fill="none"
        stroke="currentColor"
        stroke-width={props.salto.vivo ? 2.5 : 1.5}
        stroke-linecap="round"
        opacity={props.salto.vivo ? 1 : 0.55}
      />
      <circle ref={punto} r="6" fill="currentColor" opacity="0" />
    </g>
  );
}

function Tira(props: {
  cintas: readonly Cinta[];
  saltos: readonly Salto[];
  ancho: () => number;
  angosto: () => boolean;
  etiqueta: string;
}) {
  const puesta = createMemo(() =>
    disponer(props.cintas, props.ancho(), props.angosto()),
  );
  const ids = createMemo(() => [...puesta().lugares.keys()]);
  const trazos = createMemo(() =>
    props.saltos.filter(
      (s) =>
        s.desde !== s.hasta &&
        puesta().lugares.has(s.desde) &&
        puesta().lugares.has(s.hasta),
    ),
  );
  return (
    <svg
      role="img"
      aria-label={props.etiqueta}
      viewBox={`0 0 ${props.ancho()} ${puesta().alto}`}
      class="h-auto w-full text-foreground"
    >
      <For each={puesta().rieles}>
        {(y) => (
          <line
            x1="0"
            x2={props.ancho()}
            y1={y}
            y2={y}
            stroke-dasharray="1 7"
            stroke-linecap="round"
            stroke-width="2"
            class="stroke-border"
          />
        )}
      </For>
      <For each={puesta().titulos}>
        {(t) => (
          <text y={t.y} class="fill-muted-foreground text-[13px]">
            {t.texto}
          </text>
        )}
      </For>
      <For each={ids()}>
        {(id) => (
          <Celda
            lugar={() => puesta().lugares.get(id)}
            ancho={props.ancho}
            angosto={props.angosto}
          />
        )}
      </For>
      <For each={trazos()}>
        {(s) => (
          <Arco
            salto={s}
            de={puesta().lugares.get(s.desde)!}
            a={puesta().lugares.get(s.hasta)!}
            angosto={props.angosto()}
          />
        )}
      </For>
    </svg>
  );
}

const CASILLA = 44;
const CASILLA_ALTA = 44;
const CABEZA = 22;
const GRADA = 72;

function Imagen(props: {
  rejilla: Rejilla;
  fase: FaseMemoria;
  ancho: () => number;
  angosto: () => boolean;
  tocar: (f: number, c: number) => void;
}) {
  const { filas, columnas, base, bytes } = PIXEL;
  const total = filas * columnas;
  const casilla = () => (props.angosto() ? 50 : CASILLA + 8);
  const xTabla = () => (props.ancho() - casilla() * columnas) / 2 + 12;
  const yTira = () => CABEZA + filas * CASILLA_ALTA + GRADA;
  const celda = () => props.ancho() / total;
  const pos = (f: number, c: number) => f * columnas + c;
  const enTabla = (f: number, c: number) => ({
    x: xTabla() + c * casilla(),
    y: CABEZA + f * CASILLA_ALTA,
  });
  const enTira = (p: number) => ({ x: p * celda(), y: yTira() });
  const r = () => props.rejilla;
  const focoEn = () => {
    const f = r().foco;
    return f ? pos(f.f, f.c) : undefined;
  };
  const saltados = (p: number) => {
    const f = r().foco;
    if (!f) return false;
    if (props.fase === "fila") return p < f.f * columnas;
    return p < pos(f.f, f.c);
  };

  let tira: SVGGElement | undefined;
  createEffect(
    () => r().aplanada,
    (ahora, antes) => {
      if (!tira || !ahora || antes !== false || reducido()) return;
      const piezas = [...tira.querySelectorAll<SVGGElement>("[data-pixel]")];
      piezas.forEach((el, p) => {
        const f = Math.floor(p / columnas);
        const de = enTabla(f, p % columnas);
        const a = enTira(p);
        gsap.from(el, {
          x: de.x - a.x,
          y: de.y - a.y,
          opacity: 0,
          duration: 0.55,
          delay: p * 0.035,
          ease: "power2.inOut",
        });
      });
    },
  );

  const direccion = () => {
    const f = r().foco;
    return f ? direccionPixel(base, columnas, bytes, f.f, f.c).direccion : 0;
  };

  return (
    <svg
      role="group"
      aria-label={`Imagen de ${filas} filas y ${columnas} columnas${r().aplanada ? ", guardada como una tira de 24 píxeles" : ""}${r().foco ? `. Píxel de la fila ${r().foco!.f}, columna ${r().foco!.c}` : ""}`}
      viewBox={`0 0 ${props.ancho()} ${yTira() + 70}`}
      class="h-auto w-full text-foreground"
    >
      <For each={Array.from({ length: columnas }, (_, c) => c)}>
        {(c) => (
          <text
            x={xTabla() + c * casilla() + casilla() / 2}
            y="13"
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[12px]"
          >
            {c}
          </text>
        )}
      </For>
      <text
        x={xTabla() - 14}
        y="13"
        text-anchor="end"
        class="fill-muted-foreground text-[12px]"
      >
        fila \ col
      </text>
      <For each={Array.from({ length: filas }, (_, f) => f)}>
        {(f) => (
          <>
            <text
              x={xTabla() - 14}
              y={CABEZA + f * CASILLA_ALTA + CASILLA_ALTA / 2}
              text-anchor="end"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {f}
            </text>
            <For each={Array.from({ length: columnas }, (_, c) => c)}>
              {(c) => {
                const l = () => enTabla(f, c);
                const elegir = () => {
                  if (r().libre) props.tocar(f, c);
                };
                return (
                  <g
                    role={r().libre ? "button" : undefined}
                    tabindex={r().libre ? 0 : undefined}
                    aria-label={
                      r().libre ? `Píxel fila ${f}, columna ${c}` : undefined
                    }
                    onClick={elegir}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        elegir();
                      }
                    }}
                    class={r().libre ? "cursor-pointer focus-ring" : undefined}
                  >
                    <rect
                      x={l().x + 1}
                      y={l().y + 1}
                      width={casilla() - 2}
                      height={CASILLA_ALTA - 2}
                      rx="6"
                      stroke-width="1.5"
                      data-foco={focoEn() === pos(f, c) ? "" : undefined}
                      data-elegible={r().libre ? "" : undefined}
                      class={[
                        "escena-cubeta transition-colors duration-200",
                        saltados(pos(f, c)) ? "fill-foreground/15" : "",
                      ]}
                    />
                  </g>
                );
              }}
            </For>
          </>
        )}
      </For>

      <g ref={tira} opacity={r().aplanada ? 1 : 0}>
        <Show when={focoEn() !== undefined && r().posicion !== undefined}>
          <path
            d={`M${enTabla(r().foco!.f, r().foco!.c).x + casilla() / 2} ${enTabla(r().foco!.f, r().foco!.c).y + CASILLA_ALTA} L${enTira(focoEn()!).x + celda() / 2} ${yTira() - 2}`}
            fill="none"
            stroke-width="2"
            stroke-dasharray="4 4"
            class="stroke-gold"
          />
        </Show>
        <For each={Array.from({ length: total }, (_, p) => p)}>
          {(p) => {
            const l = () => enTira(p);
            const otraFila = () => Math.floor(p / columnas) % 2 === 1;
            return (
              <g data-pixel>
                <rect
                  x={l().x + 0.5}
                  y={l().y}
                  width={celda() - 1}
                  height="40"
                  rx="4"
                  stroke-width="1.5"
                  data-foco={
                    r().posicion === p ||
                    (focoEn() === p && props.fase !== "fila")
                      ? ""
                      : undefined
                  }
                  class={[
                    "escena-cubeta transition-colors duration-200",
                    saltados(p)
                      ? "fill-foreground/15"
                      : otraFila()
                        ? "fill-muted/50"
                        : "",
                  ]}
                />
                <Show when={!props.angosto() || p % columnas === 0}>
                  <text
                    x={l().x + celda() / 2}
                    y={l().y + 20}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {p}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <For each={Array.from({ length: filas }, (_, f) => f)}>
          {(f) => {
            const x = () => f * columnas * celda() + 2;
            const w = () => columnas * celda() - 4;
            return (
              <g class="text-muted-foreground">
                <path
                  d={`M${x()} ${yTira() + 46} v3 h${w()} v-3`}
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                />
                <text
                  x={x() + w() / 2}
                  y={yTira() + 66}
                  text-anchor="middle"
                  class="fill-current text-[13px]"
                >
                  fila {f}
                </text>
              </g>
            );
          }}
        </For>
        <Show when={props.fase === "direccion" && focoEn() !== undefined}>
          <text
            x={Math.min(
              props.ancho() - 24,
              Math.max(24, enTira(focoEn()!).x + celda() / 2),
            )}
            y={yTira() - 8}
            text-anchor="middle"
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            {mil(direccion())}
          </text>
        </Show>
      </g>
    </svg>
  );
}

function Estaciones(props: { paso: PasoMemoria }) {
  return (
    <div class="grid grid-cols-2 gap-1.5 sm:auto-cols-fr sm:grid-flow-col sm:gap-2">
      <For each={props.paso.estaciones}>
        {(e) => (
          <div
            data-activa={e.activa ? "" : undefined}
            class="escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-3 py-2 sm:px-4"
          >
            <span class="type-caption text-muted-foreground">{e.nombre}</span>
            <span
              class={[
                "font-mono text-sm font-semibold sm:text-base",
                { "text-destructive": e.error },
              ]}
            >
              {e.valor ?? "·"}
            </span>
          </div>
        )}
      </For>
    </div>
  );
}

function Registro(props: { filas: readonly FilaAcceso[] }) {
  return (
    <table class="w-full text-left font-mono text-sm">
      <caption class="sr-only">
        Cada lectura: su cuenta, su dirección, las operaciones que costó y las
        celdas que habría que mirar recorriendo.
      </caption>
      <thead class="type-caption text-muted-foreground">
        <tr>
          <th scope="col" class="px-2 py-1 font-normal">
            lectura
          </th>
          <th scope="col" class="px-2 py-1 font-normal max-sm:hidden">
            cuenta
          </th>
          <th scope="col" class="px-2 py-1 font-normal">
            operaciones
          </th>
          <th scope="col" class="px-2 py-1 font-normal">
            recorriendo
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.filas.slice(-5)}>
          {(f) => (
            <tr class="border-t border-border">
              <td class="px-2 py-1">{f.etiqueta}</td>
              <td class="px-2 py-1 max-sm:hidden">
                {f.cuenta} = {mil(f.direccion)}
              </td>
              <td class="px-2 py-1">{f.operaciones}</td>
              <td class="px-2 py-1">{mil(f.recorrer)}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}

export default function EscenaMemoria(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  const [tipo, setTipo] = createSignal<Tipo>("i32");
  const [entradaBase, setEntradaBase] = createSignal("1000");
  const [entradaI, setEntradaI] = createSignal("3");
  const [lenguaje, setLenguaje] = createSignal<"c" | "rust">("c");
  const [entradaFuera, setEntradaFuera] = createSignal("100");
  const [error, setError] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [angosto, setAngosto] = createSignal(false);

  const inicial = (): PasoMemoria[] => {
    if (props.capitulo !== "libre") return GUIONES[props.capitulo]();
    const a = arrayDeValores(1000, "i32", [10, 20, 30, 40, 50]);
    return [
      {
        ...pasosLectura(a, 3)[0]!,
        texto:
          "El array es tuyo: un millón de valores en memoria. Elige el tipo, la base y la posición, y lee.",
      },
    ];
  };

  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoMemoria>({
    raiz: () => raiz,
    inicial,
    libre,
    tiempo: 1500,
  });
  const totalGuion = r.pasos().length;
  const paso = r.paso;
  const ancho = () => (angosto() ? ANGOSTO : ANCHO);
  const fueraAbierta = () =>
    props.capitulo === "fuera" && r.i() >= totalGuion - 1;

  const lograr = (id: string) => {
    setLogrados((s) => (s.has(id) ? s : new Set([...s, id])));
  };

  const ultimos: Map<number, Tipo> = new Map();
  const leer = () => {
    const i = Number(entradaI());
    const b = Number(entradaBase());
    if (!Number.isInteger(i) || i < 0 || i >= LECTURAS) {
      setError(`Escribe una posición entre 0 y ${mil(LECTURAS - 1)}.`);
      return;
    }
    if (!Number.isInteger(b) || b < 0 || b > 16_000) {
      setError("Escribe una base entre 0 y 16.000.");
      return;
    }
    setError("");
    const a = arrayDelEstudiante(tipo(), b);
    const nuevos = pasosLectura(a, i, paso().accesos);
    r.agregar(nuevos);
    if (i === 0) lograr("cero");
    if (i > 500_000) lograr("lejos");
    const antes = ultimos.get(i);
    if (antes && antes !== tipo()) lograr("tipo");
    ultimos.set(i, tipo());
    if (a.direccion(i) === 10_000 && b === 2000 && tipo() === "f64")
      lograr("diez-mil");
  };

  const leerFuera = () => {
    const i = Number(entradaFuera());
    if (!Number.isInteger(i) || i < 0 || i > FUERA_MAXIMO) {
      setError(`Escribe una posición entre 0 y ${FUERA_MAXIMO}.`);
      return;
    }
    setError("");
    const nuevos = pasosFuera(lenguaje(), i);
    r.agregar(nuevos);
    if (lenguaje() === "c" && i === 50) lograr("saldo");
    if (lenguaje() === "rust" && i < 5) lograr("dentro");
    if (lenguaje() === "rust" && i === 50) lograr("para");
  };

  const reiniciar = () => {
    setError("");
    r.poner(inicial());
  };

  onSettled(() => {
    if (!raiz) return;
    const medir = () => setAngosto(raiz!.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(raiz);
    return () => observador.disconnect();
  });

  const lineas = () => {
    const p = paso();
    return CODIGO[p.programa].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(p.fase) ?? false),
    }));
  };

  const etiqueta = () => {
    const c = paso().cintas;
    const piezas = c.flatMap((x) => x.piezas);
    const foco = piezas.find((p) => p.tono === "foco");
    const salto = paso().saltos.length
      ? `, con ${paso().saltos.length} ${paso().saltos.length === 1 ? "salto" : "saltos"}`
      : "";
    return `Memoria como tira de bytes: ${piezas.filter((p) => !p.pliegue).length} celdas a la vista${foco ? `, en foco la dirección ${foco.dir === undefined ? "por calcular" : mil(foco.dir)}` : ""}${salto}.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Estaciones paso={paso()} />

      <div class="flex flex-1 flex-col justify-center">
        <Show
          when={paso().rejilla}
          fallback={
            <Tira
              cintas={paso().cintas}
              saltos={r.espera() ? [] : paso().saltos}
              ancho={ancho}
              angosto={angosto}
              etiqueta={etiqueta()}
            />
          }
        >
          {(rejilla) => (
            <Imagen
              rejilla={rejilla()}
              fase={paso().fase}
              ancho={ancho}
              angosto={angosto}
              tocar={(f, c) => r.agregar(pasosPixel(f, c, true))}
            />
          )}
        </Show>
      </div>

      <Show when={paso().accesos.length > 0}>
        <Registro filas={paso().accesos} />
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="grid grid-cols-2 items-end gap-2 sm:grid-cols-[auto_1fr_1fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              leer();
            }}
          >
            <label class="flex flex-col gap-1 type-caption">
              Tipo
              <select
                class={CAMPO}
                value={tipo()}
                onChange={(e) => setTipo(e.currentTarget.value as Tipo)}
              >
                <For each={Object.entries(TAMANOS)}>
                  {([nombre, bytes]) => (
                    <option value={nombre}>
                      {nombre} ({bytes} bytes)
                    </option>
                  )}
                </For>
              </select>
            </label>
            <label class="flex flex-col gap-1 type-caption">
              Base
              <input
                class={CAMPO}
                value={entradaBase()}
                onInput={(e) => setEntradaBase(e.currentTarget.value)}
                inputmode="numeric"
                maxlength={5}
                autocomplete="off"
              />
            </label>
            <label class="flex flex-col gap-1 type-caption">
              Posición i
              <input
                class={CAMPO}
                value={entradaI()}
                onInput={(e) => setEntradaI(e.currentTarget.value)}
                inputmode="numeric"
                maxlength={6}
                autocomplete="off"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              Leer a[i]
            </button>
          </form>
          <Show when={error()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {error()}
            </p>
          </Show>
          <Retos retos={RETOS} logrados={logrados()} />
        </div>
      </Show>

      <Show when={fueraAbierta()}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              leerFuera();
            }}
          >
            <label class="flex w-28 flex-col gap-1 type-caption">
              Posición i
              <input
                class={CAMPO}
                value={entradaFuera()}
                onInput={(e) => setEntradaFuera(e.currentTarget.value)}
                inputmode="numeric"
                maxlength={3}
                autocomplete="off"
              />
            </label>
            <fieldset class="m-0 flex items-center gap-1 border-0 p-0">
              <legend class="sr-only">Lenguaje</legend>
              <For each={["c", "rust"] as const}>
                {(l) => (
                  <button
                    type="button"
                    aria-pressed={lenguaje() === l ? "true" : "false"}
                    class={lenguaje() === l ? PRINCIPAL : BOTON}
                    onClick={() => setLenguaje(l)}
                  >
                    {l === "c" ? "C" : "Rust"}
                  </button>
                )}
              </For>
            </fieldset>
            <button type="submit" class={PRINCIPAL}>
              Leer a[i]
            </button>
          </form>
          <Show when={error()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {error()}
            </p>
          </Show>
          <Retos retos={RETOS_FUERA} logrados={logrados()} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}
