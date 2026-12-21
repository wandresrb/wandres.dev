/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onCleanup,
  onSettled,
  type Component,
} from "solid-js";
import { Dynamic } from "@solidjs/web";
import { LUGARES } from "@lib/study/escenas/localidad";
import {
  guionDistancias,
  guionLibre,
  guionLineas,
  inicioLibre,
  type CapituloLineas,
  type OpcionesLibre,
  type PasoDistancia,
  type PasoLineas,
} from "@lib/study/escenas/localidad-guiones";
import {
  guionMedida,
  type CapituloMedida,
  type PasoMedida,
} from "@lib/study/escenas/localidad-medidas";
import { Lateral, PRINCIPAL, reducido } from "./comun";
import { EscenaCampos, EscenaMapas, EscenaMatriz } from "./cache-carreras";
import { Mudanza, PanelLectura, TableroCache } from "./cache-tablero";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";

export type Capitulo =
  | CapituloLineas
  | CapituloMedida
  | "distancias"
  | "matriz"
  | "lista"
  | "mejorar"
  | "libre";

const CAMPO =
  "min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 text-foreground focus-ring";

function usarAngosto(raiz: () => HTMLElement | undefined) {
  const [angosto, setAngosto] = createSignal(false);
  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const medir = () => setAngosto(el.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  });
  return angosto;
}

const pseudo = (
  codigo: readonly { texto: string; activa?: boolean }[],
  parado: boolean,
) =>
  codigo.map((l) => ({ texto: l.texto, activa: Boolean(l.activa) && !parado }));

function EscenaLineas(props: { capitulo: CapituloLineas }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoLineas>({
    raiz: () => raiz,
    inicial: () => guionLineas(props.capitulo),
    tiempo: 2100,
  });
  const angosto = usarAngosto(() => raiz);
  const indice = () => (r.espera() ? Math.max(0, r.i() - 1) : r.i());
  const visto = () => r.pasos()[indice()]!;
  const [adelante, setAdelante] = createSignal(0);
  createEffect(indice, (i, antes) => {
    if (antes !== undefined && i === antes + 1) setAdelante((n) => n + 1);
  });
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <PanelLectura paso={visto} />
      <TableroCache
        paso={visto}
        adelante={adelante}
        angosto={angosto}
        elegir={r.espera() && r.paso().elegirLinea ? r.responder : undefined}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => pseudo(r.paso().codigo, Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const RETOS = [
  {
    id: "quince",
    texto: "Logra 15 aciertos por cada fallo en la primera pasada.",
  },
  { id: "todas", texto: "Haz que falle cada lectura de la primera pasada." },
  { id: "cero", texto: "Consigue una segunda pasada sin ningún fallo." },
  {
    id: "igual",
    texto: "Haz que la segunda pasada falle tanto como la primera.",
  },
] as const;

const SALTOS_LIBRES = [1, 2, 4, 8, 16, 32];
const LINEAS_LIBRES = [16, 32, 64];
const SITIOS_LIBRES = [2, 4, 6];
const ENTEROS_LIBRES = [32, 48, 96];

function Eleccion(props: {
  nombre: string;
  valores: readonly number[];
  valor: number;
  cambiar: (v: number) => void;
}) {
  return (
    <label class="flex min-w-0 flex-col gap-1 type-caption">
      {props.nombre}
      <select
        class={CAMPO}
        onChange={(e) => props.cambiar(Number(e.currentTarget.value))}
      >
        <For each={props.valores}>
          {(v) => (
            <option value={v} selected={v === props.valor}>
              {v}
            </option>
          )}
        </For>
      </select>
    </label>
  );
}

function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [o, setO] = createSignal<OpcionesLibre>({
    salto: 1,
    bytesLinea: 64,
    lineas: 4,
    enteros: 48,
  });
  const r = usarRecorrido<PasoLineas>({
    raiz: () => raiz,
    inicial: () => inicioLibre(o()),
    libre: true,
    tiempo: 650,
  });
  const angosto = usarAngosto(() => raiz);
  const [resultado, setResultado] =
    createSignal<ReturnType<typeof guionLibre>>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [adelante, setAdelante] = createSignal(0);
  createEffect(r.i, (i, antes) => {
    if (antes !== undefined && i === antes + 1) setAdelante((n) => n + 1);
  });

  const cambiar = (parte: Partial<OpcionesLibre>) => {
    const nuevas = { ...o(), ...parte };
    setO(nuevas);
    setResultado(undefined);
    r.poner(inicioLibre(nuevas));
  };
  const recorrer = () => {
    const corrida = guionLibre(o());
    r.poner(inicioLibre(o()));
    flush();
    r.agregar(corrida.pasos);
    setResultado(corrida);
  };
  const terminado = () =>
    Boolean(resultado()) && r.i() === r.pasos().length - 1;
  createEffect(
    () => ({ c: resultado(), fin: terminado() }),
    ({ c, fin }) => {
      if (!c || !fin) return;
      const { primera, segunda } = c;
      setLogrados((prev) => {
        const hechos = new Set(prev);
        if (primera.aciertos >= primera.fallos * 15) hechos.add("quince");
        if (primera.aciertos === 0) hechos.add("todas");
        if (segunda.fallos === 0) hechos.add("cero");
        if (segunda.fallos === primera.fallos) hechos.add("igual");
        return hechos;
      });
    },
  );

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-col gap-3 border-b border-border pb-4">
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Eleccion
            nombre="Salto, en enteros"
            valores={SALTOS_LIBRES}
            valor={o().salto}
            cambiar={(salto) => cambiar({ salto })}
          />
          <Eleccion
            nombre="Línea, en bytes"
            valores={LINEAS_LIBRES}
            valor={o().bytesLinea}
            cambiar={(bytesLinea) => cambiar({ bytesLinea })}
          />
          <Eleccion
            nombre="Sitios de la caché"
            valores={SITIOS_LIBRES}
            valor={o().lineas}
            cambiar={(lineas) => cambiar({ lineas })}
          />
          <Eleccion
            nombre="Enteros del array"
            valores={ENTEROS_LIBRES}
            valor={o().enteros}
            cambiar={(enteros) => cambiar({ enteros })}
          />
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <button type="button" class={PRINCIPAL} onClick={recorrer}>
            Recorrer dos veces
          </button>
          <Show when={terminado() && resultado()} keyed>
            {(c) => (
              <span class="type-body-sm">
                Primera pasada: {c.primera.fallos} fallos de{" "}
                {c.primera.lecturas}. Segunda: {c.segunda.fallos}.
              </span>
            )}
          </Show>
        </div>
      </div>
      <PanelLectura paso={r.paso} />
      <TableroCache paso={r.paso} adelante={adelante} angosto={angosto} />
      <Lateral ancla={() => raiz} codigo={() => pseudo(r.paso().codigo, false)}>
        <Decir recorrido={r} />
        <Retos retos={RETOS} logrados={logrados()} />
      </Lateral>
    </div>
  );
}

const ALTURAS = [62, 88, 114];

function EscenaDistancias() {
  let raiz: HTMLDivElement | undefined;
  let viajero: SVGCircleElement | undefined;
  const r = usarRecorrido<PasoDistancia>({
    raiz: () => raiz,
    inicial: guionDistancias,
    tiempo: 2600,
  });
  const angosto = usarAngosto(() => raiz);
  const visto = () =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso();
  const ancho = () => (angosto() ? 340 : 760);
  const x0 = () => (angosto() ? 50 : 76);
  const xDe = (ns: number) => x0() + (ns / 100) * (ancho() - x0() - 34);
  const BASE = 150;

  createEffect(
    () => {
      const p = visto();
      const ns = p.viaje === undefined ? undefined : LUGARES[p.viaje]!.ns;
      return { start: x0(), ns, end: ns === undefined ? 0 : xDe(ns) };
    },
    ({ start, ns, end }) => {
      if (!viajero) return;
      gsap.killTweensOf(viajero);
      gsap.set(viajero, { attr: { cx: start } });
      if (ns === undefined || reducido()) return;
      gsap.to(viajero, {
        attr: { cx: end },
        duration: Math.max(0.25, ns / 70),
        ease: "none",
        yoyo: true,
        repeat: 1,
      });
    },
  );
  onCleanup(() => viajero && gsap.killTweensOf(viajero));

  const filas = () =>
    visto().vistos.map((k) => [LUGARES[k]!.nombre, `${LUGARES[k]!.ns} ns`]);
  const descripcion = () =>
    `Regla de tiempo desde el procesador: ${visto()
      .vistos.map((k) => `${LUGARES[k]!.corto} a ${LUGARES[k]!.ns} ns`)
      .join(", ")}.`;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${ancho()} 200`}
        class="h-auto w-full text-foreground"
      >
        <rect
          x="0"
          y={BASE - 26}
          width={x0() - 10}
          height="52"
          rx="10"
          stroke-width="1.5"
          class="escena-cubeta"
        />
        <text
          x={(x0() - 10) / 2}
          y={BASE}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-current font-mono text-[14px] font-semibold"
        >
          CPU
        </text>
        <line
          x1={x0()}
          x2={ancho() - 34}
          y1={BASE}
          y2={BASE}
          stroke-width="2"
          class="stroke-border"
        />
        <For each={[0, 1, 2, 3]}>
          {(k) => {
            const l = LUGARES[k]!;
            const y = () => (k === 3 ? BASE - 62 : BASE - ALTURAS[k]!);
            const activa = () => visto().viaje === k;
            return (
              <Show when={visto().vistos.includes(k)}>
                <g class="text-foreground">
                  <line
                    x1={xDe(l.ns)}
                    x2={xDe(l.ns)}
                    y1={BASE + 8}
                    y2={y() + 14}
                    stroke-width="1.5"
                    class={activa() ? "stroke-gold" : "stroke-muted-foreground"}
                  />
                  <text
                    x={k === 3 ? xDe(l.ns) + 16 : xDe(l.ns) + 6}
                    y={y()}
                    text-anchor={k === 3 ? "end" : "start"}
                    class="fill-current font-mono text-[15px] font-semibold"
                  >
                    {l.corto} · {l.ns} ns
                  </text>
                </g>
              </Show>
            );
          }}
        </For>
        <circle ref={viajero} cx={x0()} cy={BASE} r="8" class="fill-gold" />
        <text x={x0()} y={BASE + 40} class="fill-muted-foreground text-[13px]">
          distancia = tiempo de una lectura
        </text>
      </svg>
      <Tabla
        columnas={["Lugar", "Tiempo aproximado de una lectura"]}
        filas={filas()}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => pseudo(r.paso().codigo, Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const aNumero = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 1 });

function EscenaMedidas(props: { capitulo: CapituloMedida }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoMedida>({
    raiz: () => raiz,
    inicial: () => guionMedida(props.capitulo),
    tiempo: 2800,
  });
  const visto = createMemo(() => {
    const p = r.paso();
    if (!r.espera()) return p;
    if (p.medida) return r.pasos()[r.i() - 1] ?? p;
    return {
      ...p,
      filas: p.filas?.map((f) => ({ ...f, valor: 0, rotulo: "·" })),
    };
  });
  const etiqueta = () => {
    const m = visto().medida;
    if (!m) return "";
    const series = m.series
      .map(
        (s) =>
          `${s.nombre}: ${s.valores
            .slice(0, m.hasta ?? s.valores.length)
            .map((v) => (v === null ? "—" : aNumero(v)))
            .join(", ")}`,
      )
      .join(". ");
    return `Gráfica medida según ${m.ejeNombre}. ${series}.`;
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={visto().datos} />
      <Show when={visto().filas} keyed>
        {(filas) => <Barras titulo={visto().titulo ?? ""} filas={filas} />}
      </Show>
      <Show when={visto().mudanza} keyed>
        {(m) => <Mudanza antes={m.antes} />}
      </Show>
      <Show when={visto().medida}>
        <Lienzo medida={() => visto().medida!} etiqueta={etiqueta} />
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => pseudo(r.paso().codigo, Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

function escenaDe(c: Capitulo): Component {
  if (c === "distancias") return EscenaDistancias;
  if (c === "matriz") return EscenaMatriz;
  if (c === "lista") return EscenaMapas;
  if (c === "mejorar") return EscenaCampos;
  if (c === "libre") return EscenaLibre;
  if (c === "linea" || c === "localidad" || c === "recorrido" || c === "contar")
    return () => <EscenaLineas capitulo={c} />;
  return () => <EscenaMedidas capitulo={c} />;
}

export default function EscenaCacheLineas(props: { capitulo: Capitulo }) {
  return <Dynamic component={escenaDe(props.capitulo)} />;
}
