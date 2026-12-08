/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Match, Show, Switch, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  BYTES,
  ESPERADO,
  ETAPAS,
  MESON_BUILD,
  MODOS,
  PROYECTOS,
  RAIZ,
  RESULTADOS,
  WRAP,
  guionFmt,
  guionGit,
  guionHash,
  guionModos,
  guionOpciones,
  guionOverride,
  guionParches,
  guionPromocion,
  guionProvide,
  guionSubproyecto,
  guionVentana,
  guionWrap,
  hashJuguete,
  hasta,
  recorrer,
  type Caso,
  type Columna,
  type Etapa,
  type Modo,
  type PasoLamina,
  type PasoModo,
  type PasoSubproyecto,
  type PasoWrap,
  type PrediceWrap,
} from "@lib/study/escenas/meson-subproyectos-y-wraps";
import { BOTON, DISCRETO, Lateral, PRINCIPAL, reducido } from "./comun";
import { Opciones, Retos, usarAngosto, usarGuion } from "./meson-comun";

export type CapituloWraps =
  | "ventana"
  | "subproyecto"
  | "override"
  | "opciones"
  | "wrap"
  | "hash"
  | "parches"
  | "git"
  | "provide"
  | "modos"
  | "promocion"
  | "fmt"
  | "libre";

const RETOS = [
  {
    id: "forzar",
    texto: "Construye el subproyecto aunque el sistema tenga la biblioteca.",
  },
  {
    id: "sinred",
    texto: "Compila sin red con la copia que ya está en subprojects/.",
  },
  {
    id: "reserva",
    texto: "Haz que falle porque no se permite ninguna reserva.",
  },
  { id: "hash", texto: "Haz que la comprobación detenga el recorrido." },
] as const;

const ANCHO = 760;
const ANGOSTO = 340;

const FILAS = {
  normal: { ancho: ANCHO, alta: 76, fila: 88, riel: 34, letra: "text-[20px]" },
  chico: { ancho: ANGOSTO, alta: 40, fila: 50, riel: 18, letra: "text-[12px]" },
};

function Recorrido(props: {
  etapas: readonly Etapa[];
  angosto: () => boolean;
  etiqueta: string;
}) {
  const m = () => (props.angosto() ? FILAS.chico : FILAS.normal);
  const y = (k: number) => k * m().fila + 2;
  const alto = () => m().fila * ETAPAS.length;
  let ficha: SVGCircleElement | undefined;
  const ultima = () =>
    props.etapas.reduce((u, e, k) => (e.estado === "ausente" ? u : k), -1);
  createEffect(
    () => ultima(),
    (_, antes) => {
      if (!ficha || antes === undefined || reducido()) return;
      gsap.fromTo(
        ficha,
        { scale: 1.8 },
        {
          scale: 1,
          duration: 0.4,
          ease: "back.out(2)",
          transformOrigin: "50% 50%",
          clearProps: "transform",
        },
      );
    },
  );
  return (
    <svg
      role="img"
      aria-label={props.etiqueta}
      viewBox={`0 0 ${m().ancho} ${alto()}`}
      class="my-auto h-auto w-full text-foreground"
    >
      <For keyed={false} each={props.etapas}>
        {(e, k) => (
          <g class="grafo-grupo" data-estado={e().estado}>
            <Show when={k < ETAPAS.length - 1}>
              <line
                class="grafo-flecha"
                x1={m().riel}
                y1={y(k) + m().alta}
                x2={m().riel}
                y2={y(k + 1)}
              />
            </Show>
            <rect
              class="grafo-nodo"
              x={1}
              y={y(k)}
              width={m().ancho - 2}
              height={m().alta}
              rx="12"
            />
            <text
              x={m().riel * 2}
              y={y(k) + m().alta / 2}
              dominant-baseline="central"
              class={`fill-current font-mono font-semibold ${m().letra}`}
            >
              {ETAPAS[k]!.nombre}
            </text>
            <text
              x={m().ancho - m().riel / 2 - 4}
              y={y(k) + m().alta / 2}
              text-anchor="end"
              dominant-baseline="central"
              class={`fill-current ${m().letra}`}
            >
              {e().nota}
            </text>
          </g>
        )}
      </For>
      <Show when={ultima() >= 0}>
        <circle
          ref={ficha}
          cx={m().riel}
          cy={y(Math.max(ultima(), 0)) + m().alta / 2}
          r={props.angosto() ? 6 : 10}
          class="fill-gold"
        />
      </Show>
    </svg>
  );
}

const TREN = {
  normal: {
    ancho: ANCHO,
    alto: 640,
    w: 200,
    h: 110,
    filas: { arriba: 24, medio: 150, abajo: 276 },
    columnas: [4, 280, 556],
    panel: 404,
    titulo: 30,
    carpeta: { y: 454, h: 74, w: 232, gap: 16 },
    letra: "text-[24px]",
    chica: "text-[20px]",
  },
  chico: {
    ancho: ANGOSTO,
    alto: 430,
    w: 96,
    h: 60,
    filas: { arriba: 8, medio: 96, abajo: 184 },
    columnas: [1, 122, 243],
    panel: 258,
    titulo: 22,
    carpeta: { y: 292, h: 56, w: 106, gap: 10 },
    letra: "text-[14px]",
    chica: "text-[13px]",
  },
};

const SITIO: Readonly<
  Record<string, { c: number; f: "arriba" | "medio" | "abajo" }>
> = {
  [RAIZ]: { c: 0, f: "medio" },
  texto: { c: 1, f: "arriba" },
  red: { c: 1, f: "abajo" },
  base: { c: 2, f: "medio" },
};

function Arbol(props: {
  paso: () => PasoSubproyecto;
  angosto: () => boolean;
  etiqueta: () => string;
}) {
  const m = () => (props.angosto() ? TREN.chico : TREN.normal);
  const lugar = (id: string) => ({
    x: m().columnas[SITIO[id]!.c]!,
    y: m().filas[SITIO[id]!.f],
  });
  const camino = (de: string, a: string) => {
    const p = lugar(de);
    const q = lugar(a);
    const x1 = p.x + m().w;
    const y1 = p.y + m().h / 2;
    const x2 = q.x - 7;
    const y2 = q.y + m().h / 2;
    const c = (x2 - x1) / 2;
    return `M${x1} ${y1} C${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}`;
  };
  const x = (k: number) => k * (m().carpeta.w + m().carpeta.gap) + 1;
  return (
    <svg
      role="group"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${m().ancho} ${m().alto}`}
      class="my-auto h-auto w-full text-foreground"
    >
      <defs>
        <marker
          id="wraps-punta"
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
      <For each={props.paso().flechas}>
        {(f) => (
          <path
            d={camino(f.de, f.a)}
            class="grafo-flecha"
            marker-end="url(#wraps-punta)"
          />
        )}
      </For>
      <For each={PROYECTOS}>
        {(p) => (
          <g
            class="grafo-grupo transition-opacity duration-300"
            data-estado={props.paso().estados[p.nombre]}
            opacity={props.paso().ocultos.includes(p.nombre) ? 0 : undefined}
            aria-label={`${p.nombre}: ${props.paso().estados[p.nombre]}`}
          >
            <rect
              class="grafo-nodo"
              x={lugar(p.nombre).x}
              y={lugar(p.nombre).y}
              width={m().w}
              height={m().h}
              rx="12"
            />
            <text
              x={lugar(p.nombre).x + m().w / 2}
              y={lugar(p.nombre).y + m().h / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class={`fill-current font-mono font-semibold ${m().letra}`}
            >
              {p.nombre}
            </text>
          </g>
        )}
      </For>
      <line
        class="grafo-flecha"
        x1={0}
        y1={m().panel}
        x2={m().ancho}
        y2={m().panel}
      />
      <text
        x={0}
        y={m().panel + m().titulo}
        dominant-baseline="central"
        class={`fill-current font-mono ${m().chica}`}
      >
        subprojects/
      </text>
      <For keyed={false} each={props.paso().carpetas}>
        {(c, k) => (
          <g class="grafo-grupo" data-estado="listo">
            <rect
              class="grafo-nodo"
              x={x(k)}
              y={m().carpeta.y}
              width={m().carpeta.w}
              height={m().carpeta.h}
              rx="10"
            />
            <text
              x={x(k) + m().carpeta.w / 2}
              y={m().carpeta.y + m().carpeta.h / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class={`fill-current font-mono ${m().chica}`}
            >
              {c()}/
            </text>
          </g>
        )}
      </For>
    </svg>
  );
}

function Bytes(props: {
  bytes: () => readonly number[];
  activo: () => boolean;
  alTocar: (k: number) => void;
}) {
  const calculado = () => hashJuguete(props.bytes());
  const iguales = () => calculado() === ESPERADO;
  return (
    <div class="flex flex-col gap-3 border-t border-border pt-4">
      <div
        role="group"
        aria-label="Bytes del archivo descargado"
        class="grid grid-cols-6 gap-1"
      >
        <For keyed={false} each={props.bytes()}>
          {(b, k) => (
            <button
              type="button"
              disabled={!props.activo()}
              aria-label={`Byte ${k + 1}: ${b().toString(16).padStart(2, "0")}`}
              data-ocupada={b() !== BYTES[k] ? "" : undefined}
              class="turno-celda focus-ring min-h-11 rounded-lg font-mono text-sm enabled:cursor-pointer"
              onClick={() => props.alTocar(k)}
            >
              {b().toString(16).padStart(2, "0")}
            </button>
          )}
        </For>
      </div>
      <dl
        aria-live="polite"
        class="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-sm"
      >
        <dt class="text-muted-foreground">source_hash</dt>
        <dd class="m-0">{ESPERADO}</dd>
        <dt class="text-muted-foreground">calculado</dt>
        <dd class="m-0">
          {calculado()} {iguales() ? "(coincide)" : "(no coincide)"}
        </dd>
      </dl>
      <p class="m-0 type-caption text-muted-foreground">
        Archivo y hash de juguete: 12 bytes y 8 cifras. Meson usa SHA-256, de 64
        cifras.
      </p>
    </div>
  );
}

function Interruptores(props: {
  caso: () => Caso;
  activo: boolean;
  alCambiar: (c: Partial<Caso>) => void;
}) {
  const claves = [
    ["sistema", "En el sistema"],
    ["extraido", "Carpeta extraída"],
    ["enCache", "En packagecache/"],
  ] as const;
  return (
    <div class="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-label="Valor de --wrap-mode"
        class="flex flex-wrap items-center gap-2"
      >
        <span class="w-full font-mono type-caption text-muted-foreground">
          --wrap-mode
        </span>
        <For each={MODOS}>
          {(m: Modo) => (
            <button
              type="button"
              role="radio"
              aria-checked={props.caso().modo === m ? "true" : "false"}
              disabled={!props.activo}
              class={props.caso().modo === m ? PRINCIPAL : BOTON}
              onClick={() => props.alCambiar({ modo: m })}
            >
              {m}
            </button>
          )}
        </For>
      </div>
      <div class="flex flex-wrap gap-2">
        <For each={claves}>
          {([clave, nombre]) => (
            <button
              type="button"
              role="switch"
              aria-checked={props.caso()[clave] ? "true" : "false"}
              disabled={!props.activo}
              class={props.caso()[clave] ? PRINCIPAL : BOTON}
              onClick={() => props.alCambiar({ [clave]: !props.caso()[clave] })}
            >
              {nombre}: {props.caso()[clave] ? "sí" : "no"}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}

const esOpciones = (
  p: PrediceWrap | undefined,
): p is Extract<PrediceWrap, { opciones: readonly string[] }> =>
  Boolean(p && "opciones" in p);

function EscenaSubproyecto() {
  const pasos = guionSubproyecto();
  const [elegida, setElegida] = createSignal<string>();
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const guion = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => {
      setElegida(undefined);
      setAviso("");
    },
  });
  const { i, paso, espera, resolver, reiniciar } = guion;
  const comprobar = () => {
    const p = espera();
    if (!p) return;
    if (elegida() === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Arbol
        paso={paso}
        angosto={angosto}
        etiqueta={() =>
          `Proyectos, paso ${i() + 1} de ${pasos.length}. En subprojects: ${paso().carpetas.join(", ") || "nada"}.`
        }
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          MESON_BUILD.map((texto, k) => ({
            texto,
            activa: paso().lineas.includes(k),
          }))
        }
      >
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{paso().texto}</p>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={espera()} keyed>
          {(p) => (
            <>
              <Opciones
                etiqueta="Tu predicción"
                opciones={p.opciones}
                elegida={elegida}
                alElegir={(o) => {
                  setElegida(o);
                  setAviso("");
                }}
              />
              <button
                type="button"
                class={`${PRINCIPAL} self-start`}
                disabled={!elegida()}
                onClick={comprobar}
              >
                Comprobar
              </button>
            </>
          )}
        </Show>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={reiniciar}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}

function EscenaRecorrido(props: { pasos: () => PasoWrap[] }) {
  const pasos = props.pasos();
  const [bytes, setBytes] = createSignal<readonly number[]>(BYTES);
  const [elegida, setElegida] = createSignal<string>();
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { i, paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => {
      setElegida(undefined);
      setAviso("");
    },
  });
  const opciones = () => {
    const p = espera();
    return esOpciones(p) ? p : undefined;
  };
  const etapas = createMemo(() =>
    hasta(
      recorrer({
        modo: "default",
        sistema: false,
        extraido: false,
        enCache: paso().cache ?? false,
        bytes: paso().servidor ? bytes() : BYTES,
      }),
      paso().etapas,
    ),
  );
  const tocar = (k: number) => {
    setBytes(bytes().map((b, n) => (n === k ? (b + 1) % 256 : b)));
    const p = espera();
    if (p && "byte" in p) resolver();
  };
  const comprobar = () => {
    const p = opciones();
    if (!p) return;
    if (elegida() === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Recorrido
        etapas={etapas()}
        angosto={angosto}
        etiqueta={`Recorrido del wrap, paso ${i() + 1} de ${pasos.length}: ${etapas()
          .filter((e) => e.nota)
          .map((e) => `${e.id}, ${e.nota}`)
          .join("; ")}`}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          WRAP.map((texto, k) => ({
            texto,
            activa: paso().lineas.includes(k),
          }))
        }
      >
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{paso().texto}</p>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={paso().servidor}>
          <Bytes bytes={bytes} activo={() => true} alTocar={tocar} />
        </Show>
        <Show when={opciones()} keyed>
          {(p) => (
            <>
              <Opciones
                etiqueta="Tu predicción"
                opciones={p.opciones}
                elegida={elegida}
                alElegir={(o) => {
                  setElegida(o);
                  setAviso("");
                }}
              />
              <button
                type="button"
                class={`${PRINCIPAL} self-start`}
                disabled={!elegida()}
                onClick={comprobar}
              >
                Comprobar
              </button>
            </>
          )}
        </Show>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={() => {
            setBytes(BYTES);
            reiniciar();
          }}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}

const lineasModo = (c: Caso) => [
  { texto: `meson setup build --wrap-mode=${c.modo}`, activa: true },
  { texto: "texto = dependency('texto')" },
];

function EscenaModos(props: {
  libre: boolean;
  pasos?: () => PasoModo[];
  interruptores?: boolean;
}) {
  const pasos = (props.pasos ?? guionModos)();
  const inicial: Caso = {
    modo: "default",
    sistema: false,
    extraido: false,
    enCache: false,
    bytes: BYTES,
  };
  const [caso, setCaso] = createSignal<Caso>(inicial);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [elegida, setElegida] = createSignal<string>();
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    libre: props.libre,
    alMoverse: () => {
      setElegida(undefined);
      setAviso("");
    },
  });
  const actual = () => (props.libre ? caso() : paso().caso);
  const recorrido = createMemo(() => recorrer(actual()));
  const mostrar = () => props.libre || paso().mostrar;
  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  createEffect(
    () => (props.libre ? { c: caso(), fin: recorrido().fin } : undefined),
    (estado) => {
      if (!estado) return;
      const { c, fin } = estado;
      if (fin === "descargado" && c.sistema) lograr("forzar");
      if (
        (fin === "extraido" || fin === "descargado") &&
        c.modo === "nodownload"
      )
        lograr("sinred");
      if (fin === "sin-reserva") lograr("reserva");
      if (fin === "hash") lograr("hash");
    },
  );
  const comprobar = () => {
    const p = espera();
    if (!p) return;
    if (elegida() === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Recorrido
        etapas={mostrar() ? recorrido().etapas : hasta(recorrido(), 0)}
        angosto={angosto}
        etiqueta={
          mostrar()
            ? `Recorrido con ${actual().modo}: ${RESULTADOS[recorrido().fin]}`
            : `Recorrido con ${actual().modo}, por predecir`
        }
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => {
          const propio = props.libre ? undefined : paso().codigo;
          return propio
            ? propio.map((texto) => ({ texto, activa: true }))
            : lineasModo(actual());
        }}
      >
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">
            {props.libre
              ? `${RESULTADOS[recorrido().fin]}. ${recorrido().red ? "Toca la red." : "No toca la red."}`
              : paso().texto}
          </p>
          <Show when={mostrar() && !props.libre}>
            <p class="m-0 mt-2 type-caption text-muted-foreground">
              {recorrido().red ? "Toca la red." : "No toca la red."}
            </p>
          </Show>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={espera()} keyed>
          {(p) => (
            <>
              <Opciones
                etiqueta="Tu predicción"
                opciones={p.opciones}
                elegida={elegida}
                alElegir={(o) => {
                  setElegida(o);
                  setAviso("");
                }}
              />
              <button
                type="button"
                class={`${PRINCIPAL} self-start`}
                disabled={!elegida()}
                onClick={comprobar}
              >
                Comprobar
              </button>
            </>
          )}
        </Show>
        <Show when={props.interruptores ?? true}>
          <Interruptores
            caso={actual}
            activo={props.libre}
            alCambiar={(c) => setCaso({ ...caso(), ...c })}
          />
        </Show>
        <Show when={props.libre}>
          <Bytes
            bytes={() => caso().bytes}
            activo={() => true}
            alTocar={(k) =>
              setCaso({
                ...caso(),
                bytes: caso().bytes.map((b, n) =>
                  n === k ? (b + 1) % 256 : b,
                ),
              })
            }
          />
          <div class="border-t border-border pt-4">
            <Retos retos={RETOS} logrados={logrados} />
          </div>
        </Show>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={() => {
            setCaso(inicial);
            reiniciar();
          }}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}

const ESTADO_DICHO: Readonly<Record<string, string>> = {
  hecho: "en uso",
  editado: "nuevo",
  sucio: "falla",
  ausente: "vacío",
};

const COLUMNAS: Readonly<Record<number, string>> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
};

function Lamina(props: {
  columnas: () => readonly Columna[];
  angosto: () => boolean;
  etiqueta: () => string;
}) {
  let caja: HTMLDivElement | undefined;
  const firma = () =>
    props
      .columnas()
      .flatMap((c) => c.piezas.map((p) => `${c.id}/${p.id}:${p.estado}`));
  createEffect(
    () => firma(),
    (ahora, antes) => {
      if (!caja || !antes || reducido()) return;
      const nuevos = ahora.filter((f) => !antes.includes(f));
      for (const f of nuevos) {
        const el = caja.querySelector<HTMLElement>(
          `[data-pieza="${CSS.escape(f.slice(0, f.lastIndexOf(":")))}"]`,
        );
        if (!el) continue;
        gsap.fromTo(
          el,
          { scale: 0.94 },
          {
            scale: 1,
            duration: 0.35,
            ease: "back.out(2)",
            clearProps: "transform",
          },
        );
      }
    },
  );
  return (
    <div
      ref={caja}
      role="group"
      aria-label={props.etiqueta()}
      class={`grid min-h-0 flex-1 gap-3 sm:gap-4 ${props.angosto() ? "" : (COLUMNAS[props.columnas().length] ?? "")}`}
    >
      <For each={props.columnas()}>
        {(c) => (
          <section aria-label={c.titulo} class="flex min-w-0 flex-col gap-2">
            <h3 class="m-0 font-mono text-base font-semibold break-words text-muted-foreground sm:text-lg">
              {c.titulo}
            </h3>
            <ul class="m-0 flex flex-1 list-none flex-col justify-center gap-2 p-0">
              <For each={c.piezas}>
                {(p) => (
                  <li
                    data-pieza={`${c.id}/${p.id}`}
                    data-estado={p.estado}
                    class="lamina-pieza escena-estacion flex min-h-16 flex-1 flex-col justify-center gap-2 rounded-2xl px-4 py-3 sm:max-h-72 sm:px-5"
                  >
                    <span class="font-mono text-lg font-semibold break-words sm:text-2xl">
                      {p.texto}
                    </span>
                    <Show when={p.nota}>
                      <span class="type-body break-words">{p.nota}</span>
                    </Show>
                    <Show when={ESTADO_DICHO[p.estado]}>
                      <span class="sr-only">{ESTADO_DICHO[p.estado]}</span>
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </section>
        )}
      </For>
    </div>
  );
}

function EscenaLamina(props: { pasos: () => PasoLamina[] }) {
  const pasos = props.pasos();
  const [elegida, setElegida] = createSignal<string>();
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { i, paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => {
      setElegida(undefined);
      setAviso("");
    },
  });
  const comprobar = () => {
    const p = espera();
    if (!p) return;
    if (elegida() === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Lamina
        columnas={() => paso().columnas}
        angosto={angosto}
        etiqueta={() => `Paso ${i() + 1} de ${pasos.length}`}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          paso().codigo.map((texto, k) => ({
            texto,
            activa: paso().activas.includes(k),
          }))
        }
      >
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{paso().texto}</p>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={espera()} keyed>
          {(p) => (
            <>
              <Opciones
                etiqueta="Tu predicción"
                opciones={p.opciones}
                elegida={elegida}
                alElegir={(o) => {
                  setElegida(o);
                  setAviso("");
                }}
              />
              <button
                type="button"
                class={`${PRINCIPAL} self-start`}
                disabled={!elegida()}
                onClick={comprobar}
              >
                Comprobar
              </button>
            </>
          )}
        </Show>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={reiniciar}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}

const LAMINAS: Readonly<Partial<Record<CapituloWraps, () => PasoLamina[]>>> = {
  ventana: guionVentana,
  opciones: guionOpciones,
  override: guionOverride,
  provide: guionProvide,
  parches: guionParches,
  git: guionGit,
  promocion: guionPromocion,
};

export default function EscenaWraps(props: { capitulo: CapituloWraps }) {
  const c = props.capitulo;
  const lamina = LAMINAS[c];
  return (
    <Switch fallback={<EscenaModos libre={c === "libre"} />}>
      <Match when={lamina} keyed>
        {(pasos) => <EscenaLamina pasos={pasos} />}
      </Match>
      <Match when={c === "subproyecto"}>
        <EscenaSubproyecto />
      </Match>
      <Match when={c === "wrap"}>
        <EscenaRecorrido pasos={guionWrap} />
      </Match>
      <Match when={c === "hash"}>
        <EscenaRecorrido pasos={guionHash} />
      </Match>
      <Match when={c === "fmt"}>
        <EscenaModos libre={false} pasos={guionFmt} interruptores={false} />
      </Match>
    </Switch>
  );
}
