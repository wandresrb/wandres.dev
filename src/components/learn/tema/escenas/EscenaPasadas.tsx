/** @jsxImportSource solid-js */
import {
  For,
  Show,
  batch,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
} from "solid-js";
import { gsap } from "gsap";
import {
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  CICLO_SUELTO,
  FILA_IDA,
  REJILLA_ALCANCE,
  REJILLA_CICLO,
  REJILLA_DIVISAS,
  REJILLA_FILA,
  REJILLA_RESUELTO,
  REJILLA_SUELTO,
  REJILLA_TRAMPA,
  RESUELTO,
  SIN_ALCANCE,
  TEXTO_IDA,
  TEXTO_VUELTA,
  TRAMPA,
  colocarSeguro,
  conPesoEnCiclo,
  divisas,
  num,
  pesoDeTasa,
  tramo,
  trazarPasadas,
  verD,
  type FilaPasada,
  type OpcionesPasadas,
  type PasoPasada,
} from "@lib/study/escenas/caminos-con-negativos";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { Selector } from "./rec-partes";

export type Capitulo =
  | "pasada"
  | "nada"
  | "resuelto"
  | "parar"
  | "orden"
  | "ciclo"
  | "suma"
  | "libre"
  | "invariante"
  | "divisas";

type Celdas = Record<string, readonly [number, number]>;

const NOTA = "m-0 type-caption text-muted-foreground";
const BIEN = "bien";
const NADA_GRANDE = 99;

const LEER = {
  dirigido: true,
  pesos: "si",
  maxVertices: 6,
  maxAristas: 9,
  pesoMin: -30,
  pesoMax: 30,
} as const;

const TEXTO_LIBRE = "a->b 4, a->c 2, c->b -3, b->d 2, d->e -1, c->e 7";

const leer = (texto: string) => {
  const l = leerAristas(texto, LEER);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

const VARIANTES: Partial<
  Record<
    Capitulo,
    { etiqueta: string; opciones: readonly { id: string; nombre: string }[] }
  >
> = {
  nada: {
    etiqueta: "Cómo se guarda nada",
    opciones: [
      { id: BIEN, nombre: "Como nada" },
      { id: "grande", nombre: `Como ${NADA_GRANDE}, un número grande` },
    ],
  },
  parar: {
    etiqueta: "Qué hace tras una pasada sin cambios",
    opciones: [
      { id: BIEN, nombre: "Sigue hasta n − 1" },
      { id: "parar", nombre: "Para ahí" },
    ],
  },
  suma: {
    etiqueta: "El grafo",
    opciones: [
      { id: BIEN, nombre: "2 → 3 pesa −4" },
      { id: "menos1", nombre: "2 → 3 pesa −1" },
      { id: "suelto", nombre: "Ciclo inalcanzable" },
    ],
  },
  invariante: {
    etiqueta: "Orden de las aristas",
    opciones: [
      { id: BIEN, nombre: "El de la lección" },
      { id: "reves", nombre: "Al revés" },
    ],
  },
  divisas: {
    etiqueta: "Cuánto paga la vuelta de libras a dólares",
    opciones: [
      { id: BIEN, nombre: "1,30" },
      { id: "menos", nombre: "1,20" },
    ],
  },
};

function grafoDe(c: Capitulo, variante: string): Grafo {
  switch (c) {
    case "pasada":
      return TRAMPA;
    case "nada":
      return SIN_ALCANCE;
    case "orden":
      return FILA_IDA;
    case "ciclo":
      return conPesoEnCiclo(-4);
    case "suma":
      if (variante === "suelto") return CICLO_SUELTO;
      return conPesoEnCiclo(variante === "menos1" ? -1 : -4);
    case "libre":
      return leer(TEXTO_LIBRE);
    case "invariante":
      return variante === "reves"
        ? { ...RESUELTO, aristas: [...RESUELTO.aristas].reverse() }
        : RESUELTO;
    case "divisas":
      return divisas(variante === "menos" ? 1.2 : 1.3);
    default:
      return RESUELTO;
  }
}

function celdasDe(c: Capitulo, variante: string): Celdas | undefined {
  switch (c) {
    case "pasada":
      return REJILLA_TRAMPA;
    case "nada":
      return REJILLA_ALCANCE;
    case "orden":
      return REJILLA_FILA;
    case "ciclo":
      return REJILLA_CICLO;
    case "suma":
      return variante === "suelto" ? REJILLA_SUELTO : REJILLA_CICLO;
    case "libre":
      return undefined;
    case "divisas":
      return REJILLA_DIVISAS;
    default:
      return REJILLA_RESUELTO;
  }
}

const es = (a: Arista, u: string, v: string) => a.a === u && a.b === v;

function opcionesDe(
  c: Capitulo,
  variante: string,
  conComprobar: boolean,
): OpcionesPasadas {
  switch (c) {
    case "pasada":
      return { preguntaArista: (k, a) => k === 1 && es(a, "2", "1") };
    case "nada":
      return variante === BIEN ? {} : { nadaComo: NADA_GRANDE };
    case "resuelto":
      return {
        detalle: (k) => k <= 2,
        preguntaArista: (k, a) =>
          (k === 1 && es(a, "2", "1")) || (k === 2 && es(a, "1", "3")),
        preguntaPasada: (k) => k === 3,
      };
    case "parar":
      return { detalle: () => false, parar: variante !== BIEN };
    case "ciclo":
      return {
        comprobar: true,
        detalle: (k, n) => k === 1 || k === n,
        preguntaPasada: (k, n) => k === n,
      };
    case "suma":
      return { comprobar: conComprobar, detalle: (k, n) => k === n };
    case "libre":
      return { comprobar: true };
    case "invariante":
      return { detalle: () => false };
    case "divisas":
      return { comprobar: true, detalle: (k, n) => k === n };
    default:
      return {};
  }
}

const NOTAS: Record<Capitulo, string> = {
  pasada: "Debajo, una fila por pasada. Lo que acaba de cambiar va en negrita.",
  nada: "Al 2 y al 3 no se llega desde el 0.",
  resuelto: "Dentro de una pasada se usan los valores ya actualizados.",
  parar: "Cada fila es una pasada entera por las 7 aristas.",
  orden: "Lo que importa es en qué orden escribes las aristas.",
  ciclo: "La última fila, con ?, es la pasada de comprobar.",
  suma: "La última fila, con ?, es la pasada de comprobar.",
  libre: "Toca un vértice para usarlo de origen.",
  invariante:
    "Bajo cada d está su cota: el mejor camino de k aristas o menos. Se calcula aparte, sin mirar la ejecución.",
  divisas: "Cada peso es la tasa convertida: −100 · ln(tasa), redondeado.",
};

const TASAS = (vuelta: number) => {
  const producto = 0.9 * 0.9 * vuelta;
  const coma = (x: number) => x.toFixed(2).replace(".", ",");
  return `0,90 × 0,90 × ${coma(vuelta)} = ${coma(producto)}. Pesos: ${pesoDeTasa(0.9)} + ${pesoDeTasa(0.9)} + ${num(pesoDeTasa(vuelta)).replace("−", "(−")}${vuelta > 1 ? ")" : ""} = ${num(2 * pesoDeTasa(0.9) + pesoDeTasa(vuelta))}.`;
};

interface Linea {
  texto: string;
  activa?: (p: PasoPasada) => boolean;
}

function codigoDe(o: OpcionesPasadas, n: number): Linea[] {
  const comprueba = (p: PasoPasada) => Boolean(o.comprobar) && p.pasada === n;
  const fase =
    (...f: PasoPasada["fase"][]) =>
    (p: PasoPasada) =>
      f.includes(p.fase);
  const normal =
    (...f: PasoPasada["fase"][]) =>
    (p: PasoPasada) =>
      f.includes(p.fase) && !comprueba(p);
  const control =
    (...f: PasoPasada["fase"][]) =>
    (p: PasoPasada) =>
      f.includes(p.fase) && comprueba(p);
  const mira = ["mira", "no-mejora", "sin-desde", "mejora"] as const;
  const condicion =
    o.nadaComo === undefined
      ? [
          {
            texto: "            si d[u] no es nada y",
            activa: normal(...mira),
          },
          {
            texto: "               (d[v] es nada o d[u] + w < d[v]):",
            activa: normal(...mira),
          },
        ]
      : [{ texto: "            si d[u] + w < d[v]:", activa: normal(...mira) }];
  return [
    { texto: "función bellman_ford(n, aristas, origen):" },
    {
      texto:
        o.nadaComo === undefined
          ? "    d ← array de n con nada"
          : `    d ← array de n con ${o.nadaComo}  # el error`,
      activa: fase("inicio"),
    },
    { texto: "    d[origen] ← 0", activa: fase("inicio") },
    { texto: "    repetir n − 1 veces:", activa: normal("antes", "pasada") },
    {
      texto: "        para cada (u, v, w) en aristas:",
      activa: normal(...mira),
    },
    ...condicion,
    { texto: "                d[v] ← d[u] + w", activa: normal("mejora") },
    ...(o.parar
      ? [
          {
            texto: "        si nada cambió: salir del bucle",
            activa: (p: PasoPasada) =>
              p.fase === "pasada" && p.cambiaron.length === 0,
          },
        ]
      : []),
    ...(o.comprobar
      ? [
          { texto: "    # la pasada n, la de comprobar" },
          {
            texto: "    para cada (u, v, w) en aristas:",
            activa: control(...mira),
          },
          {
            texto: "        si esa arista mejora d[v]:",
            activa: control(...mira),
          },
          { texto: "            d[v] ← d[u] + w", activa: control("mejora") },
          { texto: "    si algo cambió:", activa: control("antes", "pasada") },
          {
            texto: '        devolver "hay un ciclo negativo"',
            activa: (p: PasoPasada) => p.fase === "fin" && Boolean(p.ciclo),
          },
        ]
      : []),
    {
      texto: "    devolver d",
      activa: (p) => p.fase === "fin" && !p.ciclo,
    },
  ];
}

function OrdenAristas(props: { grafo: () => Grafo; paso: () => PasoPasada }) {
  const turno = () => {
    const a = props.paso().arista;
    return a ? props.grafo().aristas.findIndex((x) => es(x, a.a, a.b)) : -1;
  };
  return (
    <ol
      aria-label="Orden en que se relajan las aristas"
      class="m-0 flex list-none flex-wrap gap-1 p-0"
    >
      <For each={props.grafo().aristas}>
        {(a, k) => (
          <li
            aria-current={k() === turno() ? "step" : undefined}
            class={`rounded-lg border px-2 py-1 font-mono text-[13px] whitespace-nowrap transition-colors duration-200 ${
              k() === turno()
                ? "border-gold bg-gold/20 font-semibold text-foreground"
                : k() < turno()
                  ? "border-border text-muted-foreground"
                  : "border-border text-foreground"
            }`}
          >
            {`${a.a}→${a.b} (${num(a.peso ?? 1)})`}
          </li>
        )}
      </For>
    </ol>
  );
}

function TablaPasadas(props: {
  grafo: () => Grafo;
  paso: () => PasoPasada;
  inicial: () => Readonly<Record<string, number | null>>;
  rondas: () => number;
  comprobar: () => boolean;
  conCota: boolean;
}) {
  const filas = createMemo(() =>
    Array.from({ length: props.rondas() }, (_, k) => k + 1),
  );
  const fila = (k: number): FilaPasada | undefined =>
    props.paso().filas.find((f) => f.pasada === k);
  const enCurso = (k: number) =>
    props.paso().pasada === k && !fila(k) && props.paso().fase !== "antes";
  const valor = (k: number, v: string) => {
    const f = fila(k);
    if (f) return verD(f.d[v]);
    return enCurso(k) ? verD(props.paso().d[v]) : "";
  };
  const cambio = (k: number, v: string) =>
    (fila(k)?.cambiaron ?? (enCurso(k) ? props.paso().cambiaron : [])).includes(
      v,
    );
  const turno = (k: number, v: string) =>
    enCurso(k) && props.paso().arista?.b === v;
  const cota = (k: number, v: string) => {
    const f = fila(k);
    return f ? `≤ ${verD(f.cota[v]).replace("nada", "—")}` : "";
  };
  const esControl = (k: number) =>
    props.comprobar() && k === props.grafo().vertices.length;
  return (
    <div class="overflow-x-auto">
      <table class="w-full table-fixed border-collapse text-center font-mono text-[13px]">
        <caption class="sr-only">
          Distancias tras cada pasada, una columna por vértice
        </caption>
        <thead>
          <tr class="text-muted-foreground">
            <th
              scope="col"
              class="w-13 px-0 py-1 text-left text-[12px] font-normal"
            >
              Pasada
            </th>
            <For each={props.grafo().vertices}>
              {(v) => (
                <th scope="col" class="px-0 py-1 font-normal">
                  {`d[${v}]`.length > 5 ? v : `d[${v}]`}
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <tr class="border-t border-border text-muted-foreground">
            <th scope="row" class="px-0 py-1.5 text-left font-normal">
              inicio
            </th>
            <For each={props.grafo().vertices}>
              {(v) => <td class="px-0 py-1.5">{verD(props.inicial()[v])}</td>}
            </For>
          </tr>
          <For each={filas()}>
            {(k) => (
              <tr
                class={`border-t ${esControl(k) ? "border-dashed border-foreground/50" : "border-border"}`}
              >
                <th
                  scope="row"
                  class={`px-0 py-1.5 text-left font-normal ${
                    props.paso().pasada === k
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {esControl(k) ? `${k} ?` : k}
                </th>
                <For each={props.grafo().vertices}>
                  {(v) => (
                    <td
                      class={`px-0 py-1.5 transition-colors duration-200 ${
                        turno(k, v) ? "bg-gold/20 text-foreground" : ""
                      } ${
                        cambio(k, v)
                          ? "font-bold text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      <span class="block min-h-[1.25em]">{valor(k, v)}</span>
                      <Show when={props.conCota}>
                        <span class="block min-h-[1.25em] text-[11px] font-normal text-muted-foreground">
                          {cota(k, v)}
                        </span>
                      </Show>
                    </td>
                  )}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}

interface Oferta {
  desde: { x: number; y: number };
  hasta: { x: number; y: number };
  texto: string;
  mejora: boolean;
}

function Viaje(props: {
  ancho: () => number;
  alto: () => number;
  oferta: () => Oferta | undefined;
}) {
  let pieza: SVGGElement | undefined;
  let linea: gsap.core.Timeline | undefined;
  const texto = () => props.oferta()?.texto ?? "";
  createEffect(
    on(
      props.oferta,
      (o) => {
        linea?.kill();
        if (!pieza) return;
        if (!o || reducido()) {
          gsap.set(pieza, { opacity: 0 });
          return;
        }
        const x = o.desde.x + (o.hasta.x - o.desde.x) * 0.72;
        const y = o.desde.y + (o.hasta.y - o.desde.y) * 0.72;
        linea = gsap
          .timeline()
          .set(pieza, { x: o.desde.x, y: o.desde.y, opacity: 1 })
          .to(pieza, { x, y, duration: 0.55, ease: "power2.inOut" })
          .to(pieza, { opacity: 0, duration: 0.25, delay: 0.35 });
      },
      { defer: true },
    ),
  );
  onCleanup(() => linea?.kill());
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${props.ancho()} ${props.alto()}`}
      class="pointer-events-none absolute inset-0 h-full w-full"
    >
      <g ref={pieza} opacity="0">
        <rect
          x={-(texto().length * 4.5 + 7)}
          y={-13}
          width={texto().length * 9 + 14}
          height={26}
          rx="13"
          stroke-width="1.5"
          class={
            props.oferta()?.mejora
              ? "fill-background stroke-gold"
              : "fill-background stroke-muted-foreground"
          }
        />
        <text
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-foreground font-mono text-[14px] font-semibold"
        >
          {texto()}
        </text>
      </g>
    </svg>
  );
}

export default function EscenaPasadas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const conSelector = VARIANTES[c];
  const [variante, setVariante] = createSignal(
    conSelector?.opciones[0]?.id ?? BIEN,
  );
  const [conComprobar, setConComprobar] = createSignal(true);
  const [g, setG] = createSignal(grafoDe(c, BIEN));
  const [celdas, setCeldas] = createSignal(celdasDe(c, BIEN));
  const [origen, setOrigen] = createSignal(
    c === "divisas" ? "USD" : g().vertices[0]!,
  );
  const [error, setError] = createSignal("");

  const opciones = (): OpcionesPasadas => ({
    origen: origen(),
    ...opcionesDe(c, variante(), conComprobar()),
  });
  const r = usarPasos(
    () => raiz,
    () => trazarPasadas(g(), opciones()),
  );
  const paso = r.paso;
  const lanzar = () => r.cargar(trazarPasadas(g(), opciones()));

  const ancho = usarAncho(() => lienzo);
  const alto = (w: number) =>
    c === "orden"
      ? 210
      : c === "divisas" || c === "pasada"
        ? 220
        : w < 480
          ? 280
          : 300;
  const caja = (w: number): Caja => ({ ancho: w, alto: alto(w), radio: 22 });
  const colocacion = (m: Caja) => colocarSeguro(g(), celdas(), m);

  const comprobar = () => Boolean(opciones().comprobar);
  const rondas = () => g().vertices.length - (comprobar() ? 0 : 1);
  const inicial = () => r.pasos()[0]!.d;

  const enCiclo = (a: Arista) => {
    const ciclo = paso().ciclo;
    if (!ciclo) return false;
    return ciclo.some(
      (u, k) => a.a === u && a.b === ciclo[(k + 1) % ciclo.length],
    );
  };
  const vertice = (v: string): EstadoVertice => {
    const p = paso();
    const valor = p.d[v] ?? null;
    return {
      tono: p.ciclo?.includes(v)
        ? "alerta"
        : p.arista?.b === v
          ? "foco"
          : valor === null
            ? "apagado"
            : "normal",
      nota: verD(valor),
      resaltado: p.fase === "mejora" && p.arista?.b === v,
      detalle: `distancia ${verD(valor)}`,
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    const rotulo = num(a.peso ?? 1);
    if (enCiclo(a)) return { tono: "alerta", resaltada: true, rotulo };
    if (p.arista && es(a, p.arista.a, p.arista.b))
      return {
        tono: p.fase === "sin-desde" ? "apagada" : "foco",
        resaltada: p.fase !== "sin-desde",
        rotulo,
      };
    return p.padre[a.b] === a.a ? { tono: "hecha", rotulo } : { rotulo };
  };

  const oferta = createMemo((): Oferta | undefined => {
    const p = paso();
    if (p.propuesto === undefined || !p.arista) return undefined;
    const lugares = colocacion(caja(ancho()));
    const [desde, hasta] = [lugares[p.arista.a], lugares[p.arista.b]];
    if (!desde || !hasta) return undefined;
    return {
      desde,
      hasta,
      texto: num(p.propuesto),
      mejora: p.fase === "mejora",
    };
  });

  const lineas = () => {
    const codigo = codigoDe(opciones(), g().vertices.length);
    return codigo.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.activa?.(paso()) ?? false),
    }));
  };

  const valorDeArista = () => {
    const p = paso();
    if (p.fase === "mejora") return `${verD(p.antes)} → ${verD(p.propuesto)}`;
    if (p.fase === "no-mejora") return `queda ${verD(p.antes)}`;
    return p.fase === "sin-desde" ? "sin cambio" : "—";
  };
  const cumpleTodo = () => paso().filas.every((f) => f.cumple);

  const elegirVariante = (v: string) => {
    batch(() => {
      setVariante(v);
      const grafo = grafoDe(c, v);
      setG(grafo);
      setCeldas(celdasDe(c, v));
      setOrigen(c === "divisas" ? "USD" : grafo.vertices[0]!);
      lanzar();
    });
  };
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setG(l.grafo);
      setOrigen(l.grafo.vertices[0]!);
      lanzar();
    });
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={conSelector}>
        {(s) => (
          <Selector
            etiqueta={s().etiqueta}
            opciones={s().opciones}
            valor={variante}
            alElegir={elegirVariante}
          />
        )}
      </Show>
      <Show when={c === "suma"}>
        <Selector
          etiqueta="La pasada de comprobar"
          opciones={[
            { id: "si", nombre: "Con ella" },
            { id: "no", nombre: "Sin ella" },
          ]}
          valor={() => (conComprobar() ? "si" : "no")}
          alElegir={(v) => {
            batch(() => {
              setConComprobar(v === "si");
              lanzar();
            });
          }}
        />
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Pasada"
          valor={paso().pasada ? `${paso().pasada} de ${rondas()}` : "—"}
          activa={paso().fase === "pasada"}
        />
        <Dato
          nombre="Arista"
          valor={paso().arista ? tramo(paso().arista!) : "—"}
        />
        <Dato
          nombre={paso().arista ? `d[${paso().arista!.b}]` : "d[v]"}
          valor={valorDeArista()}
          activa={paso().fase === "mejora"}
        />
        <Show
          when={c === "invariante"}
          fallback={
            <Dato nombre="Aristas miradas" valor={String(paso().miradas)} />
          }
        >
          <Dato
            nombre="¿d no pasa de su cota?"
            valor={cumpleTodo() ? "Sí, en todas" : "No"}
          />
        </Show>
      </div>

      <div ref={lienzo} class="relative">
        <DibujoGrafo
          grafo={g}
          alto={alto}
          colocacion={colocacion}
          descripcion={() =>
            `Grafo de ${g().vertices.length} vértices. Distancias: ${g()
              .vertices.map((v) => `${v}, ${verD(paso().d[v])}`)
              .join("; ")}.`
          }
          vertice={vertice}
          arista={arista}
          {...(c === "libre"
            ? {
                alElegirVertice: (v: string) => {
                  batch(() => {
                    setOrigen(v);
                    lanzar();
                  });
                },
              }
            : {})}
        />
        <Viaje ancho={ancho} alto={() => alto(ancho())} oferta={oferta} />
      </div>

      <OrdenAristas grafo={g} paso={paso} />

      <TablaPasadas
        grafo={g}
        paso={paso}
        inicial={inicial}
        rondas={rondas}
        comprobar={comprobar}
        conCota={c === "invariante"}
      />

      <p class={NOTA}>
        {c === "divisas"
          ? `${NOTAS.divisas} Una vuelta completa: ${TASAS(variante() === "menos" ? 1.2 : 1.3)}`
          : c === "libre"
            ? `${NOTAS.libre} Ahora es ${origen()}.`
            : NOTAS[c]}
      </p>

      <Show when={c === "orden" || c === "libre"}>
        <CampoDatos
          etiqueta={
            c === "orden"
              ? "Tus aristas, en el orden de relajar"
              : "Tu grafo: aristas con peso, como a->b 4"
          }
          inicial={c === "orden" ? TEXTO_IDA : TEXTO_LIBRE}
          accion="Ejecutar"
          error={error}
          alEnviar={enviar}
          ejemplos={
            c === "orden"
              ? [
                  { nombre: "Del origen al final", texto: TEXTO_IDA },
                  { nombre: "Del final al origen", texto: TEXTO_VUELTA },
                  {
                    nombre: "Mezclado",
                    texto: "1->2 1, 3->4 1, 0->1 1, 2->3 1",
                  },
                ]
              : [
                  { nombre: "Sin ciclos", texto: TEXTO_LIBRE },
                  {
                    nombre: "Con ciclo negativo",
                    texto: "a->b 2, b->c 3, c->d -6, d->b 1, d->e 4",
                  },
                  {
                    nombre: "Ciclo que no resta",
                    texto: "a->b 2, b->c 3, c->d -2, d->b 1, d->e 4",
                  },
                ]
          }
        />
      </Show>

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
