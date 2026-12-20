/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { gsap } from "gsap";
import {
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import {
  DECLARADOS,
  MAPAS,
  MESON_BUILD,
  OPCIONES,
  arranca,
  destino,
  guion,
  guionRpath,
  instalados,
  partes,
  rutaCompilada,
  type Capitulo,
  type Declarado,
  type FilaMapa,
  type Mapa as CapituloMapa,
  type Opciones as Rutas,
  type Parte,
} from "@lib/study/escenas/meson-instalacion";
import { Lateral, PRINCIPAL, reducido } from "./comun";
import {
  Opciones,
  Relato,
  Retos,
  Selector,
  usarAngosto,
  usarGuion,
} from "./meson-comun";

export type CapituloInstalar = Capitulo | CapituloMapa | "rpath" | "libre";

const PREFIJOS = ["/usr/local", "/usr", "/opt/saludo", "/tmp/paquete"] as const;
const DESTINOS = ["ninguno", "/tmp/paquete"] as const;
const LIBDIRS = ["lib", "lib64"] as const;

const RETOS = [
  {
    id: "opt",
    texto: "Deja el programa en /opt/saludo/bin, sin carpeta temporal.",
  },
  {
    id: "paquete",
    texto:
      "Reúne el paquete en /tmp/paquete, con un programa que crea vivir en /usr.",
  },
  { id: "lib64", texto: "Deja la biblioteca en /usr/lib64." },
] as const;

interface Lugar {
  x: number;
  y: number;
  w: number;
  h: number;
}

const NORMAL = { ancho: 760, fila: 45, alta: 38, titulo: 36, letra: 18 };
const CHICO = { ancho: 340, fila: 31, alta: 27, titulo: 26, letra: 12 };

const enBuild = DECLARADOS.filter((d) => d.enBuild);
const fuentes = DECLARADOS.filter((d) => !d.enBuild);
const dentro = instalados().filter((d) => !d.absoluta);
const fuera = instalados().filter((d) => d.absoluta);

function plano(angosto: boolean) {
  const m = angosto ? CHICO : NORMAL;
  const izquierda = angosto ? m.ancho : 280;
  const xDerecha = angosto ? 0 : 320;
  const wDerecha = m.ancho - xDerecha;
  const origen = new Map<string, Lugar>();
  let y = m.titulo;
  const columna = (ds: readonly Declarado[]) => {
    for (const d of ds) {
      origen.set(d.id, { x: 0, y, w: izquierda, h: m.alta });
      y += m.fila;
    }
  };
  columna(enBuild);
  const yFuentes = y;
  y += m.titulo;
  columna(fuentes);
  const yArbol = angosto ? y + 8 : 0;
  const lugar = new Map<string, Lugar>();
  let r = yArbol + m.titulo + m.fila;
  for (const d of dentro) {
    lugar.set(d.id, { x: xDerecha, y: r, w: wDerecha, h: m.alta });
    r += m.fila;
  }
  const yFuera = r;
  r += m.titulo;
  for (const d of fuera) {
    lugar.set(d.id, { x: xDerecha, y: r, w: wDerecha, h: m.alta });
    r += m.fila;
  }
  return {
    m,
    origen,
    lugar,
    yFuentes,
    yArbol,
    yFuera,
    xDerecha,
    alto: Math.max(y, r),
  };
}

const relativa = (d: Declarado, o: Rutas) => {
  const ps = partes(d, o)!;
  const carpeta = ps.find((p) => p.clase === "carpeta")!.texto;
  return d.absoluta ? `${carpeta}${d.id}` : `${carpeta.slice(1)}${d.id}`;
};

function Viaje(props: {
  archivo: Declarado;
  rutas: () => Rutas;
  lugar: () => Lugar;
  origen: () => Lugar;
  letra: () => number;
  anima: () => boolean;
}) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (!el || !props.anima() || reducido()) return;
    gsap.from(el, {
      x: props.origen().x - props.lugar().x,
      y: props.origen().y - props.lugar().y,
      opacity: 0.2,
      duration: 0.65,
      ease: "power2.out",
      clearProps: "transform,opacity",
    });
  });
  return (
    <g ref={el} class="grafo-grupo" data-estado="hecho">
      <rect
        class="grafo-nodo"
        x={props.lugar().x}
        y={props.lugar().y}
        width={props.lugar().w}
        height={props.lugar().h}
        rx="10"
      />
      <text
        x={props.lugar().x + 12}
        y={props.lugar().y + props.lugar().h / 2}
        dominant-baseline="central"
        ref={styled(() => ({ "font-size": `${props.letra()}px` }))}
        class="fill-current font-mono"
      >
        {relativa(props.archivo, props.rutas())}
      </text>
    </g>
  );
}

function Fila(props: {
  archivo: Declarado;
  lugar: () => Lugar;
  letra: () => number;
  viajo: () => boolean;
  elegible: () => boolean;
  elegido: () => boolean;
  alElegir: () => void;
}) {
  const estado = () => (props.viajo() ? "listo" : "ausente");
  return (
    <g
      class={["grafo-grupo", { "focus-ring": props.elegible() }]}
      data-estado={props.elegible() ? "listo" : estado()}
      data-elegible={props.elegible() ? "" : undefined}
      data-elegido={props.elegido() ? "" : undefined}
      role={props.elegible() ? "button" : undefined}
      tabindex={props.elegible() ? 0 : undefined}
      aria-pressed={
        props.elegible() ? (props.elegido() ? "true" : "false") : undefined
      }
      aria-label={
        props.elegible()
          ? props.archivo.id
          : `${props.archivo.id}: ${props.viajo() ? "instalado" : "se queda"}`
      }
      onClick={() => props.elegible() && props.alElegir()}
      onKeyDown={(e) => {
        if (props.elegible() && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          props.alElegir();
        }
      }}
    >
      <rect
        class="grafo-nodo"
        x={props.lugar().x}
        y={props.lugar().y}
        width={props.lugar().w}
        height={props.lugar().h}
        rx="10"
      />
      <text
        x={props.lugar().x + 12}
        y={props.lugar().y + props.lugar().h / 2}
        dominant-baseline="central"
        ref={styled(() => ({ "font-size": `${props.letra()}px` }))}
        class="fill-current font-mono"
      >
        {props.archivo.id}
      </text>
    </g>
  );
}

function Arbol(props: {
  rutas: () => Rutas;
  viajan: () => readonly string[];
  angosto: () => boolean;
  elegibles?: () => boolean;
  elegidos?: () => ReadonlySet<string>;
  alElegir?: (id: string) => void;
}) {
  const p = createMemo(() => plano(props.angosto()));
  const letra = () => p().m.letra;
  const [listo, setListo] = createSignal(false);
  onSettled(() => {
    setListo(true);
  });
  const llegados = () =>
    instalados()
      .map((d) => d.id)
      .filter((id) => props.viajan().includes(id));
  const conector = (id: string) => {
    const a = p().origen.get(id)!;
    const b = p().lugar.get(id)!;
    const x1 = a.x + a.w;
    const y1 = a.y + a.h / 2;
    const x2 = b.x;
    const y2 = b.y + b.h / 2;
    const c = (x2 - x1) / 2;
    return `M${x1} ${y1} C${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}`;
  };
  const titulo = (texto: string, x: number, y: number) => (
    <text
      x={x}
      y={y + p().m.titulo / 2 - 4}
      dominant-baseline="central"
      ref={styled(() => ({ "font-size": `${letra()}px` }))}
      class="fill-current font-semibold"
    >
      {texto}
    </text>
  );
  const resumen = () =>
    `${llegados().length} archivos instalados. ${llegados()
      .map((id) =>
        destino(
          DECLARADOS.find((d) => d.id === id)!,
          props.rutas(),
        ),
      )
      .join(", ")}.`;
  return (
    <svg
      role="group"
      aria-label={resumen()}
      viewBox={`0 0 ${p().m.ancho} ${p().alto}`}
      class="h-auto w-full text-foreground"
    >
      {titulo("build/", 0, 0)}
      {titulo("Fuentes", 0, p().yFuentes)}
      {titulo("Raíz: DESTDIR + prefix", p().xDerecha, p().yArbol)}
      <text
        x={p().xDerecha}
        y={p().yArbol + p().m.titulo + p().m.alta / 2 - 4}
        dominant-baseline="central"
        ref={styled(() => ({ "font-size": `${letra()}px` }))}
        class="font-mono font-semibold"
      >
        <tspan class="instalar-destdir">{props.rutas().destdir}</tspan>
        <tspan class="fill-gold-text">{props.rutas().prefix}/</tspan>
      </text>
      {titulo("Fuera de prefix", p().xDerecha, p().yFuera)}
      <Show when={!props.angosto()}>
        <For each={llegados()}>
          {(id) => <path d={conector(id)} class="instalar-viaje" />}
        </For>
      </Show>
      <For each={[...enBuild, ...fuentes]}>
        {(d) => (
          <Fila
            archivo={d}
            lugar={() => p().origen.get(d.id)!}
            letra={letra}
            viajo={() => props.viajan().includes(d.id)}
            elegible={() => (props.elegibles?.() ?? false) && d.enBuild}
            elegido={() => props.elegidos?.().has(d.id) ?? false}
            alElegir={() => props.alElegir?.(d.id)}
          />
        )}
      </For>
      <For each={llegados()}>
        {(id) => {
          const d = DECLARADOS.find((x) => x.id === id)!;
          return (
            <Viaje
              archivo={d}
              rutas={props.rutas}
              lugar={() => p().lugar.get(id)!}
              origen={() => p().origen.get(id)!}
              letra={letra}
              anima={listo}
            />
          );
        }}
      </For>
    </svg>
  );
}

function Compilada(props: { rutas: () => Rutas }) {
  return (
    <p class="turno-celda m-0 flex flex-wrap justify-between gap-x-3 rounded-xl px-4 py-3 font-mono text-sm">
      <span class="text-muted-foreground">Dentro de saluda</span>
      <span class="[overflow-wrap:anywhere]">
        RUTA_DATOS = {rutaCompilada(props.rutas())}
      </span>
    </p>
  );
}

const valorDestdir = (o: Rutas) => o.destdir || DESTINOS[0];
const aDestdir = (v: string) => (v === DESTINOS[0] ? "" : v);

function Controles(props: {
  rutas: () => Rutas;
  activo: () => boolean;
  conLibdir?: boolean;
  alCambiar: (c: Partial<Rutas>) => void;
}) {
  return (
    <div class="flex flex-col gap-2">
      <Selector
        etiqueta="prefix"
        opciones={PREFIJOS}
        valor={() => props.rutas().prefix as (typeof PREFIJOS)[number]}
        activo={props.activo}
        alElegir={(prefix) => props.alCambiar({ prefix })}
      />
      <Selector
        etiqueta="DESTDIR"
        opciones={DESTINOS}
        valor={() => valorDestdir(props.rutas()) as (typeof DESTINOS)[number]}
        activo={props.activo}
        alElegir={(v) => props.alCambiar({ destdir: aDestdir(v) })}
      />
      <Show when={props.conLibdir}>
        <Selector
          etiqueta="libdir"
          opciones={LIBDIRS}
          valor={() => props.rutas().libdir as (typeof LIBDIRS)[number]}
          activo={props.activo}
          alElegir={(libdir) => props.alCambiar({ libdir })}
        />
      </Show>
    </div>
  );
}

const lineasDe = (lineas: readonly number[]) =>
  MESON_BUILD.map((texto, k) => ({ texto, activa: lineas.includes(k) }));

function Guiada(props: { capitulo: Capitulo }) {
  const retenidos = guion(props.capitulo).map((p) => ({
    ...p,
    pregunta: p.predice,
    predice: p.predice ?? p.toca,
  }));
  const [propias, setPropias] = createSignal<Partial<Rutas>>({});
  const [marcados, setMarcados] = createSignal<ReadonlySet<string>>(new Set());
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => retenidos,
    alMoverse: () => {
      setPropias({});
      setMarcados(new Set<string>());
      setAviso("");
    },
  });
  const rutas = () => ({ ...paso().opciones, ...propias() });
  const con = () => props.capitulo !== "que";
  const responder = (o: string) => {
    const p = paso().pregunta;
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const alternar = (id: string) => {
    const nuevo = new Set(marcados());
    if (nuevo.has(id)) nuevo.delete(id);
    else nuevo.add(id);
    setMarcados(nuevo);
    setAviso("");
  };
  const comprobar = () => {
    const t = paso().toca;
    if (!t) return;
    const igual =
      [...marcados()].sort().join(" ") === [...t.respuesta].sort().join(" ");
    if (igual) resolver();
    else setAviso(t.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={con()}>
        <Controles
          rutas={rutas}
          activo={() => !espera()}
          alCambiar={(c) => setPropias({ ...propias(), ...c })}
        />
      </Show>
      <Arbol
        rutas={rutas}
        viajan={() => paso().viajan}
        angosto={angosto}
        elegibles={() => Boolean(espera() && paso().toca)}
        elegidos={marcados}
        alElegir={alternar}
      />
      <Show when={paso().compilada}>
        <Compilada rutas={rutas} />
      </Show>
      <Lateral ancla={() => raiz} codigo={() => lineasDe(paso().lineas)}>
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          alReiniciar={() => {
            setPropias({});
            reiniciar();
          }}
        >
          <Show when={espera() && paso().pregunta} keyed>
            {(p) => (
              <Opciones
                etiqueta="Tu predicción"
                opciones={p.opciones}
                elegida={() => undefined}
                alElegir={responder}
              />
            )}
          </Show>
          <Show when={espera() && paso().toca}>
            <button
              type="button"
              class={[PRINCIPAL, "self-start"]}
              onClick={comprobar}
            >
              Comprobar
            </button>
          </Show>
        </Relato>
      </Lateral>
    </div>
  );
}

function Libre() {
  const inicial: Rutas = { ...OPCIONES };
  const [rutas, setRutas] = createSignal<Rutas>(inicial);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  usarGuion({
    ancla: () => raiz,
    pasos: () => [{}],
    libre: true,
  });
  const de = (id: string) =>
    destino(
      DECLARADOS.find((d) => d.id === id)!,
      rutas(),
    );
  createEffect(
    () => ({
      opt: de("saluda") === "/opt/saludo/bin/saluda",
      paquete:
        de("saluda") === "/tmp/paquete/usr/bin/saluda" &&
        rutaCompilada(rutas()) === "/usr/share/saludo",
      lib64: de("libsaludo.a") === "/usr/lib64/libsaludo.a",
    }),
    (hechos) => {
      setLogrados((antes) => {
        const nuevos = new Set(antes);
        if (hechos.opt) nuevos.add("opt");
        if (hechos.paquete) nuevos.add("paquete");
        if (hechos.lib64) nuevos.add("lib64");
        return nuevos;
      });
    },
  );
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Controles
        rutas={rutas}
        activo={() => true}
        conLibdir
        alCambiar={(c) => setRutas({ ...rutas(), ...c })}
      />
      <Arbol
        rutas={rutas}
        viajan={() => instalados().map((d) => d.id)}
        angosto={angosto}
      />
      <Compilada rutas={rutas} />
      <div class="border-t border-border pt-4">
        <Retos retos={RETOS} logrados={logrados} />
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() => [
          {
            texto: `meson setup build --prefix=${rutas().prefix} --libdir=${rutas().libdir}`,
            activa: true,
          },
          {
            texto: `meson install -C build${rutas().destdir ? ` --destdir ${rutas().destdir}` : ""}`,
            activa: true,
          },
        ]}
      >
        <Relato
          texto={() => `saluda cae en ${de("saluda")}.`}
          aviso={() => ""}
          alReiniciar={() => setRutas(inicial)}
        />
      </Lateral>
    </div>
  );
}

function Rpath() {
  const pasos = guionRpath();
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => setAviso(""),
  });
  const busqueda = createMemo(() => arranca(paso().arranque));
  const responder = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const fila = (r: string) => {
    if (!paso().mostrar) return "¿?";
    return r === busqueda().biblioteca ? "aquí está" : "no está";
  };
  const resultado = () => {
    if (!paso().mostrar) return "¿Arranca?";
    return busqueda().arranca ? "Arranca" : "No arranca: no la encuentra";
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="turno-celda flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-xl px-4 py-4 font-mono text-lg">
        <span class="font-semibold">saluda</span>
        <span>
          {paso().arranque.momento === "build"
            ? "corre en build/"
            : `instalado en ${paso().arranque.prefix}/bin`}
        </span>
      </div>
      <Show
        when={paso().arranque.compartida}
        fallback={
          <p class="turno-celda m-0 flex flex-1 items-center justify-center rounded-xl p-4 font-mono text-lg">
            libsaludo.a ya va dentro de saluda
          </p>
        }
      >
        <div class="flex flex-1 flex-col gap-2">
          <p class="m-0 font-mono text-lg">
            libsaludo.so
            <Show when={paso().mostrar}> está en {busqueda().biblioteca}</Show>
          </p>
          <p class="m-0 type-caption text-muted-foreground">
            Se busca al arrancar, en este orden. Las dos carpetas del sistema
            son de muestra.
          </p>
          <ol
            aria-label="Dónde se busca la biblioteca"
            class="m-0 flex flex-1 list-none flex-col gap-2 p-0"
          >
            <For each={busqueda().rutas}>
              {(r) => (
                <li
                  data-ocupada={
                    paso().mostrar && r === busqueda().biblioteca
                      ? ""
                      : undefined
                  }
                  class="turno-celda flex min-h-14 flex-1 flex-wrap items-center justify-between gap-x-3 rounded-xl px-4 font-mono text-lg"
                >
                  <span>{r}</span>
                  <span class="text-base">{fila(r)}</span>
                </li>
              )}
            </For>
          </ol>
        </div>
      </Show>
      <p
        aria-live="polite"
        class="m-0 text-center font-mono text-lg font-semibold"
      >
        {resultado()}
      </p>
      <Lateral
        ancla={() => raiz}
        codigo={() => [
          {
            texto: `meson setup build --prefix=${paso().arranque.prefix}`,
            activa: true,
          },
          { texto: "executable('saluda', 'src/saluda.cpp', link_with: lib," },
          { texto: "  install: true," },
          {
            texto:
              "  install_rpath: get_option('prefix') / get_option('libdir'),",
            activa: paso().arranque.installRpath,
          },
          { texto: ")" },
        ]}
      >
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          opciones={() => espera()?.opciones}
          alElegir={responder}
          alReiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}

const CLASE_PARTE: Readonly<Record<Parte["clase"], string>> = {
  destdir: "instalar-destdir-texto",
  prefix: "text-gold-text font-semibold",
  carpeta: "",
  archivo: "font-semibold",
};

function Ruta(props: { partes: readonly Parte[] }) {
  return (
    <span class="font-mono [overflow-wrap:anywhere]">
      <For each={props.partes}>
        {(p) => <span class={CLASE_PARTE[p.clase]}>{p.texto}</span>}
      </For>
    </span>
  );
}

const DICE: Readonly<Record<FilaMapa["estado"], string>> = {
  plan: "en el plan",
  viaja: "hecho",
  queda: "se queda",
  falla: "falla",
  pendiente: "¿?",
};

function FilaDeMapa(props: { fila: FilaMapa; angosto: () => boolean }) {
  let el: HTMLLIElement | undefined;
  createEffect(
    () => props.fila.estado,
    (estado, antes) => {
      if (!el || antes === undefined || estado === antes || reducido())
        return;
      gsap.from(el, {
        x: -12,
        opacity: 0.4,
        duration: 0.45,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    },
  );
  const lectura = () => {
    const f = props.fila;
    const a = f.destino ? f.destino.map((p) => p.texto).join("") : "";
    return [f.origen, a, f.nota ?? DICE[f.estado]].filter(Boolean).join(": ");
  };
  return (
    <li
      ref={el}
      aria-label={lectura()}
      data-estado={props.fila.estado}
      class={[
        "instalar-fila flex min-h-14 flex-1 gap-x-4 gap-y-1 rounded-2xl px-4 py-2 text-base sm:text-lg",
        props.angosto() ? "flex-col justify-center" : "items-center",
      ]}
    >
      <span
        aria-hidden="true"
        class={[
          "font-mono",
          { "w-[38%] shrink-0": !props.angosto() },
          "[overflow-wrap:anywhere]",
        ]}
      >
        {props.fila.origen}
      </span>
      <span aria-hidden="true" class="min-w-0 flex-1">
        <Show
          when={props.fila.destino}
          fallback={
            <Show when={props.fila.estado === "pendiente" && !props.fila.nota}>
              <span class="text-muted-foreground">¿?</span>
            </Show>
          }
        >
          {(d) => <Ruta partes={d()} />}
        </Show>
      </span>
      <Show when={props.fila.nota}>
        <span
          aria-hidden="true"
          class="instalar-nota shrink-0 type-body-sm font-semibold"
        >
          {props.fila.nota}
        </span>
      </Show>
    </li>
  );
}

function Mapa(props: { capitulo: CapituloMapa }) {
  const pasos = MAPAS[props.capitulo]();
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => setAviso(""),
  });
  const responder = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={paso().comando}>
        <p class="turno-celda m-0 rounded-xl px-4 py-3 font-mono text-base [overflow-wrap:anywhere] sm:text-lg">
          <span aria-hidden="true" class="text-muted-foreground">
            ${" "}
          </span>
          {paso().comando}
        </p>
      </Show>
      <Show
        when={paso().archivo}
        fallback={
          <div class="flex min-h-0 flex-1 flex-col gap-2">
            <Show when={!angosto() && (paso().izquierda || paso().derecha)}>
              <p class="m-0 flex gap-4 px-4 type-label text-muted-foreground">
                <span class="w-[38%] shrink-0">{paso().izquierda}</span>
                <span>{paso().derecha}</span>
              </p>
            </Show>
            <ol
              aria-label={paso().izquierda || "Filas"}
              class="m-0 flex flex-1 list-none flex-col gap-2 p-0"
            >
              <For each={paso().filas} keyed={false}>
                {(f) => <FilaDeMapa fila={f()} angosto={angosto} />}
              </For>
            </ol>
          </div>
        }
      >
        {(a) => (
          <figure class="m-0 flex flex-1 flex-col gap-2">
            <figcaption class="font-mono type-label text-muted-foreground [overflow-wrap:anywhere]">
              {a().nombre}
            </figcaption>
            <ol
              aria-label={`Líneas de ${a().nombre}`}
              class="turno-celda m-0 flex flex-1 list-none flex-col justify-center gap-1 rounded-2xl p-3 font-mono text-base sm:p-5 sm:text-lg"
            >
              <For each={a().lineas}>
                {(linea, k) => (
                  <li
                    aria-current={
                      a().activas.includes(k()) ? "step" : undefined
                    }
                    data-activa={a().activas.includes(k()) ? "" : undefined}
                    class="instalar-linea min-h-[1.6em] rounded px-2 [overflow-wrap:anywhere]"
                  >
                    {linea}
                  </li>
                )}
              </For>
            </ol>
          </figure>
        )}
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          paso().codigo.map((texto, k) => ({
            texto,
            activa: paso().activas.includes(k),
          }))
        }
      >
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          alReiniciar={reiniciar}
        >
          <Show when={espera()} keyed>
            {(p) => (
              <Opciones
                etiqueta="Tu predicción"
                opciones={p.opciones}
                elegida={() => undefined}
                alElegir={responder}
              />
            )}
          </Show>
        </Relato>
      </Lateral>
    </div>
  );
}

const ES_MAPA = (c: CapituloInstalar): c is CapituloMapa => c in MAPAS;

export default function EscenaInstalar(props: { capitulo: CapituloInstalar }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Guiada capitulo={c as Capitulo} />}>
      <Match when={c === "rpath"}>
        <Rpath />
      </Match>
      <Match when={c === "libre"}>
        <Libre />
      </Match>
      <Match when={ES_MAPA(c) && c} keyed>
        {(m) => <Mapa capitulo={m as CapituloMapa} />}
      </Match>
    </Switch>
  );
}
