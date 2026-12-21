/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
} from "solid-js";
import {
  CAMBIOS,
  configurar,
  guion,
  mesonBuildDe,
  taller,
  vistaLibre,
  type Capitulo,
  type Cuadro,
  type Puerta,
  type Vista,
} from "@lib/study/escenas/meson-fases";
import { BOTON, DISCRETO, Lateral, PRINCIPAL, reducido } from "./comun";
import { Retos, usarAngosto, usarGuion } from "./meson-comun";

interface Medidas {
  ancho: number;
  alto: number;
  origen: number;
  reglas: number;
  producto: number;
  puertaH: number;
  puertaW: number;
  salto: number;
  cabeza: number;
  fila: number;
  caracter: number;
  columnas: number;
  notaDebajo: boolean;
  titulo: string;
  letra: string;
  nota: string;
}
const NORMAL: Medidas = {
  ancho: 760,
  alto: 646,
  origen: 130,
  reglas: 220,
  producto: 84,
  puertaH: 64,
  puertaW: 300,
  salto: 20,
  cabeza: 52,
  fila: 33,
  caracter: 11.4,
  columnas: 3,
  notaDebajo: false,
  titulo: "text-[20px]",
  letra: "text-[19px]",
  nota: "text-[18px]",
};
const CHICO: Medidas = {
  ancho: 340,
  alto: 470,
  origen: 112,
  reglas: 154,
  producto: 52,
  puertaH: 44,
  puertaW: 150,
  salto: 14,
  cabeza: 46,
  fila: 20,
  caracter: 7.2,
  columnas: 2,
  notaDebajo: true,
  titulo: "text-[13px]",
  letra: "text-[12px]",
  nota: "text-[12px]",
};

interface Puesta {
  c: Cuadro | undefined;
  x: number;
  y: number;
  w: number;
  h: number;
  columnas: number;
}
interface Colocada {
  p: Puerta | undefined;
  cx: number;
  cy: number;
}
interface Cable {
  d: string;
  activa: boolean;
}

const bajada = (x1: number, y1: number, x2: number, y2: number) =>
  x1 === x2
    ? `M${x1} ${y1} L${x2} ${y2}`
    : `M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;

function columnasDe(
  c: Cuadro | undefined,
  w: number,
  m: Medidas,
  quiere: number,
) {
  const larga = Math.max(0, ...(c?.filas ?? []).map((f) => f.texto.length));
  const cabe = (n: number) => larga * m.caracter <= (w - 24) / n;
  for (let n = quiere; n > 1; n -= 1) if (cabe(n)) return n;
  return 1;
}

function colocar(v: Vista, m: Medidas) {
  const X = 2;
  const W = m.ancho - 4;
  const centro = m.ancho / 2;
  const cajas: Puesta[] = [];
  const puertas: Colocada[] = [];
  const cables: Cable[] = [];
  const caja = (
    c: Cuadro | undefined,
    x: number,
    y: number,
    w: number,
    h: number,
    quiere = 2,
  ) => cajas.push({ c, x, y, w, h, columnas: columnasDe(c, w, m, quiere) });

  let y = 2;
  caja(v.origen, X, y, W, m.origen, m.columnas);
  y += m.origen;
  const encendida = Boolean(v.decide?.activa);
  cables.push({
    d: bajada(centro, y, centro, y + m.salto - 7),
    activa: encendida,
  });
  y += m.salto;
  puertas.push({ p: v.decide, cx: centro, cy: y + m.puertaH / 2 });
  y += m.puertaH;
  const salida = y;
  y += m.salto;

  const n = v.ramas.length;
  const ancho = n > 1 ? (W - 8) / 2 : W;
  v.ramas.forEach((r, i) => {
    const x = X + i * (ancho + 8);
    const cx = x + ancho / 2;
    let yr = y;
    caja(r.reglas, x, yr, ancho, m.reglas);
    cables.push({ d: bajada(centro, salida, cx, yr - 7), activa: encendida });
    yr += m.reglas;
    const corre = Boolean(r.ejecuta?.activa);
    cables.push({ d: bajada(cx, yr, cx, yr + m.salto - 7), activa: corre });
    yr += m.salto;
    puertas.push({ p: r.ejecuta, cx, cy: yr + m.puertaH / 2 });
    yr += m.puertaH;
    cables.push({ d: bajada(cx, yr, cx, yr + m.salto - 7), activa: corre });
    yr += m.salto;
    caja(r.producto, x, yr, ancho, m.producto, 1);
  });
  return { alto: m.alto, cajas, puertas, cables };
}

const describir = (v: Vista) =>
  [
    v.origen &&
      `${v.origen.titulo}: ${v.origen.filas.map((f) => f.texto).join(", ")}`,
    v.decide && `${v.decide.nombre}, ${v.decide.nota ?? ""}`,
    ...v.ramas.flatMap((r) => [
      r.reglas &&
        `${r.reglas.titulo}${r.reglas.nota ? ` (${r.reglas.nota})` : ""}: ${r.reglas.filas.map((f) => f.texto).join(", ")}`,
      r.ejecuta && `${r.ejecuta.nombre}, ${r.ejecuta.nota ?? ""}`,
      r.producto && `programa ${r.producto.titulo}`,
    ]),
  ]
    .filter(Boolean)
    .join(". ");

function Compuerta(props: { g: () => Colocada; m: () => Medidas }) {
  let el: SVGRectElement | undefined;
  createEffect(
    () => props.g().p?.activa,
    (activa, antes) => {
      if (!el || !activa || antes === undefined || reducido()) return;
      gsap.fromTo(
        el,
        { scale: 1.06 },
        {
          scale: 1,
          duration: 0.35,
          ease: "back.out(2)",
          transformOrigin: "50% 50%",
          clearProps: "transform",
        },
      );
    },
  );
  const m = () => props.m();
  const p = () => props.g().p;
  return (
    <g
      class="fases-puerta"
      data-activa={p()?.activa ? "" : undefined}
      data-rota={p()?.rota ? "" : undefined}
      data-fantasma={p() ? undefined : ""}
    >
      <rect
        ref={el}
        x={props.g().cx - m().puertaW / 2}
        y={props.g().cy - m().puertaH / 2}
        width={m().puertaW}
        height={m().puertaH}
        rx={m().puertaH / 2}
      />
      <text
        x={props.g().cx}
        y={props.g().cy - m().puertaH * 0.1}
        text-anchor="middle"
        class={[
          p() ? "fill-current font-mono font-semibold" : "fases-nota",
          m().titulo,
        ]}
      >
        {p()?.nombre ?? "sin este paso"}
      </text>
      <text
        x={props.g().cx}
        y={props.g().cy + m().puertaH * 0.32}
        text-anchor="middle"
        class={["fases-nota", m().nota]}
      >
        {p()?.rota ? "se detuvo aquí" : p()?.nota}
      </text>
    </g>
  );
}

function Caja(props: { c: () => Puesta; m: () => Medidas }) {
  const m = () => props.m();
  const p = () => props.c();
  const filas = () => p().c?.filas ?? [];
  const porColumna = () => Math.ceil(filas().length / p().columnas) || 1;
  const anchoColumna = () => (p().w - 24) / p().columnas;
  const tituloY = () =>
    filas().length || !p().c
      ? p().y + m().cabeza * (m().notaDebajo ? 0.44 : 0.62)
      : p().y + p().h / 2 - (m().notaDebajo ? 8 : -6);
  return (
    <g class="fases-caja" data-fantasma={p().c ? undefined : ""}>
      <rect x={p().x} y={p().y} width={p().w} height={p().h} rx="14" />
      <Show
        when={p().c}
        fallback={
          <text
            x={p().x + p().w / 2}
            y={p().y + p().h / 2}
            text-anchor="middle"
            dominant-baseline="central"
            class={["fases-nota", m().nota]}
          >
            todavía no existe
          </text>
        }
      >
        <text
          x={p().x + 12}
          y={tituloY()}
          class={["fill-current font-mono font-semibold", m().titulo]}
        >
          {p().c?.titulo}
        </text>
        <Show when={p().c?.nota}>
          <text
            x={m().notaDebajo ? p().x + 12 : p().x + p().w - 14}
            y={m().notaDebajo ? tituloY() + 18 : tituloY()}
            text-anchor={m().notaDebajo ? "start" : "end"}
            class={["fases-nota font-mono", m().nota]}
          >
            {p().c?.nota}
          </text>
        </Show>
        <For each={filas()} keyed={false}>
          {(f, k) => (
            <text
              x={p().x + 12 + Math.floor(k / porColumna()) * anchoColumna()}
              y={p().y + m().cabeza + ((k % porColumna()) + 0.72) * m().fila}
              class={["fases-fila fill-current font-mono", m().letra]}
              data-nueva={f().nueva ? "" : undefined}
              data-apagada={f().apagada ? "" : undefined}
            >
              {f().texto}
            </text>
          )}
        </For>
      </Show>
    </g>
  );
}

function Tablero(props: {
  vista: () => Vista;
  angosto: () => boolean;
  etiqueta: () => string;
}) {
  const punta = createUniqueId();
  const m = () => (props.angosto() ? CHICO : NORMAL);
  const geo = createMemo(() => colocar(props.vista(), m()));
  return (
    <svg
      role="img"
      aria-label={`${props.etiqueta()}. ${describir(props.vista())}`}
      viewBox={`0 0 ${m().ancho} ${geo().alto}`}
      class="h-auto w-full text-foreground"
    >
      <defs>
        <marker
          id={punta}
          viewBox="0 0 8 8"
          refX="1"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0 L8 4 L0 8 Z" class="grafo-punta" />
        </marker>
      </defs>
      <For each={geo().cables}>
        {(c) => (
          <path
            d={c.d}
            class="fases-cable"
            data-activa={c.activa ? "" : undefined}
            marker-end={`url(#${punta})`}
          />
        )}
      </For>
      <For each={geo().cajas} keyed={false}>
        {(c) => <Caja c={c} m={m} />}
      </For>
      <For each={geo().puertas} keyed={false}>
        {(g) => <Compuerta g={g} m={m} />}
      </For>
    </svg>
  );
}

const RETOS = [
  { id: "dos", texto: "Consigue que corran exactamente dos comandos." },
  { id: "solo", texto: "Consigue que Meson se reconfigure sin meson setup." },
  { id: "nada", texto: "Cambia algo y consigue que compilar no haga nada." },
  { id: "clang", texto: "Compila el programa con clang++." },
] as const;

const INICIO_LIBRE =
  "El proyecto está compilado en build/. Cambia algo y corre lo que creas que hace falta.";

export default function EscenaFases(props: { capitulo: Capitulo | "libre" }) {
  const libre = props.capitulo === "libre";
  const capitulo = props.capitulo === "libre" ? "fases" : props.capitulo;
  const pasos = () => GUION;
  const GUION = guion(capitulo);
  const [aviso, setAviso] = createSignal("");

  let obra = taller();
  const [dirs, setDirs] = createSignal([obra.d]);
  let cambiado = false;
  const [version, setVersion] = createSignal(0);
  const [encendido, setEncendido] = createSignal<{
    reconfiguro: boolean;
    compilo: string | undefined;
  }>({ reconfiguro: false, compilo: undefined });
  const [relato, setRelato] = createSignal(INICIO_LIBRE);
  const [salidaLibre, setSalidaLibre] = createSignal<readonly string[]>([]);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const lograr = (id: string) => setLogrados((s) => new Set([...s, id]));
  const refrescar = () => setVersion(version() + 1);

  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const {
    i,
    paso,
    espera,
    resolver,
    reiniciar: alInicio,
  } = usarGuion({
    ancla: () => raiz,
    pasos,
    libre,
    alMoverse: () => setAviso(""),
  });

  const responder = (id: string) => {
    const p = espera();
    if (!p) return;
    if (id === p.respuesta) resolver();
    else setAviso(p.pista);
  };

  const cambiar = (c: (typeof CAMBIOS)[number]) => {
    c.aplicar(obra.p);
    cambiado = true;
    setEncendido({ reconfiguro: false, compilo: undefined });
    setSalidaLibre([]);
    setRelato(`${c.texto} Aún no corriste nada.`);
    refrescar();
  };
  const compilar = (nombre: string) => {
    const d = dirs().find((x) => x.nombre === nombre)!;
    const r = d.compilar();
    const n = r.comandos.length;
    setEncendido({
      reconfiguro: r.reconfiguro,
      compilo: n ? nombre : undefined,
    });
    setSalidaLibre(r.comandos);
    setRelato(
      `${r.reconfiguro ? "Meson se reconfiguró solo. " : ""}${
        n
          ? `Corrieron ${n} ${n === 1 ? "comando" : "comandos"} en ${nombre}/.`
          : "Ningún comando: nada por hacer."
      }`,
    );
    if (n === 2) lograr("dos");
    if (r.reconfiguro) lograr("solo");
    if (cambiado && n === 0) lograr("nada");
    if (n > 0 && d.cxx === "clang++") lograr("clang");
    cambiado = false;
    refrescar();
  };
  const otroDirectorio = () => {
    const d = configurar(obra.p, "build-2");
    setDirs([obra.d, d]);
    setEncendido({ reconfiguro: true, compilo: undefined });
    setSalidaLibre([]);
    setRelato(`build-2/ guardó ${d.cxx} y ${d.std}. Falta compilar allí.`);
    refrescar();
  };
  const reiniciar = () => {
    if (!libre) {
      alInicio();
      return;
    }
    obra = taller();
    setDirs([obra.d]);
    cambiado = false;
    setEncendido({ reconfiguro: false, compilo: undefined });
    setSalidaLibre([]);
    setRelato(INICIO_LIBRE);
    refrescar();
  };

  const vista = () => {
    version();
    return libre ? vistaLibre(obra.p, dirs(), encendido()) : paso().vista;
  };
  const lineas = () => {
    version();
    if (libre) return mesonBuildDe(obra.p).map((texto) => ({ texto }));
    return paso().codigo.map((texto, k) => ({
      texto,
      activa: paso().lineas.includes(k),
    }));
  };
  const salida = () => (libre ? salidaLibre() : (paso().salida ?? []));

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Tablero
        vista={vista}
        angosto={angosto}
        etiqueta={() =>
          libre
            ? "Directorio de build"
            : `Las dos fases, paso ${i() + 1} de ${GUION.length}`
        }
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{libre ? relato() : paso().texto}</p>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={espera()} keyed>
          {(p) => (
            <div
              role="group"
              aria-label="Elige una respuesta"
              class="flex flex-wrap gap-2"
            >
              <For each={p.opciones}>
                {(o) => (
                  <button
                    type="button"
                    class={[
                      BOTON,
                      "h-auto! min-h-11 whitespace-normal! text-left",
                    ]}
                    onClick={() => responder(o.id)}
                  >
                    {o.etiqueta}
                  </button>
                )}
              </For>
            </div>
          )}
        </Show>
        <Show when={salida().length}>
          <div class="flex flex-col gap-1">
            <p class="m-0 type-caption text-muted-foreground">
              Salida del modelo, ilustrativa
            </p>
            <pre class="fases-salida m-0 overflow-x-auto rounded-xl p-3 font-mono text-xs whitespace-pre-wrap">
              {salida().join("\n")}
            </pre>
          </div>
        </Show>
        <Show when={libre}>
          <div class="flex flex-col gap-2">
            <For each={CAMBIOS}>
              {(c) => (
                <button
                  type="button"
                  class={[
                    BOTON,
                    "h-auto! min-h-11 whitespace-normal! text-left",
                  ]}
                  onClick={() => cambiar(c)}
                >
                  {c.texto.replace(/\.$/, "")}
                </button>
              )}
            </For>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <For each={dirs()}>
              {(d) => (
                <button
                  type="button"
                  class={PRINCIPAL}
                  onClick={() => compilar(d.nombre)}
                >
                  meson compile -C {d.nombre}
                </button>
              )}
            </For>
            <button
              type="button"
              class={BOTON}
              disabled={dirs().length > 1}
              onClick={otroDirectorio}
            >
              meson setup build-2
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </Show>
        <button
          type="button"
          class={[DISCRETO, "self-start"]}
          onClick={reiniciar}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}
