/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { gsap } from "gsap";
import { For, Match, Show, Switch, createEffect } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  ARCHIVOS_OPCION,
  BANCO_INICIAL,
  CODIGO_CONF,
  CODIGO_NDEBUG,
  ESTACIONES,
  NOMBRES,
  NOMBRES_BUILDTYPE,
  NOMBRES_NDEBUG,
  PLANTILLA,
  compilacion,
  correrBanco,
  guionCapas,
  guionNdebug,
  guionPlantilla,
  guionRecorrido,
  hojas,
  quienGana,
  type Banco,
  type BNdebug,
  type Buildtype,
  type Capa,
  type Capas,
  type Hoja,
} from "@lib/study/escenas/meson-opciones";
import { Lateral, reducido } from "./comun";
import { Relato, Retos, Selector, usarAngosto, usarGuion } from "./meson-comun";

export type CapituloOpciones =
  "quien-gana" | "ndebug" | "plantilla" | "recorrido" | "libre";

const palabra = {
  gana: "gana",
  tapada: "tapada",
  apagada: "apagada",
  encendida: "encendida",
} as const;
type EstadoHoja = keyof typeof palabra;

const destellar = (el: Element | undefined) => {
  if (!el || reducido()) return;
  gsap.fromTo(
    el,
    { scale: 1.1 },
    {
      scale: 1,
      duration: 0.35,
      ease: "back.out(2)",
      clearProps: "transform",
    },
  );
};

function Pila(props: {
  lista: () => readonly Hoja[];
  ganadora: () => Capa | undefined;
  tocable: () => boolean;
  alTocar: (c: Capa) => void;
  angosto: () => boolean;
}) {
  const m = () =>
    props.angosto()
      ? { w: 340, x: 26, h: 54, gap: 8, sk: 12, nombre: 13, valor: 13 }
      : { w: 760, x: 40, h: 68, gap: 12, sk: 24, nombre: 19, valor: 19 };
  const y = (k: number) => 8 + k * (m().h + m().gap);
  const alto = () => y(props.lista().length) + 4;
  const fin = () => {
    const k = props.lista().findIndex((h) => h.capa === props.ganadora());
    return k < 0 ? 4 : y(k) + m().h / 2;
  };
  let rayo: SVGLineElement | undefined;
  createEffect(
    () => fin(),
    (a) => {
      if (!rayo) return;
      if (reducido()) rayo.setAttribute("y2", String(a));
      else
        gsap.to(rayo, { attr: { y2: a }, duration: 0.35, ease: "power2.out" });
    },
  );
  const estado = (h: Hoja): EstadoHoja =>
    !h.encendida
      ? "apagada"
      : !props.ganadora()
        ? "encendida"
        : h.capa === props.ganadora()
          ? "gana"
          : "tapada";
  return (
    <svg
      role="group"
      aria-label="Lugares donde la opción puede tener valor, del más fuerte al más débil"
      viewBox={`0 0 ${m().w} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <line
        ref={rayo}
        class="hoja-rayo"
        x1={m().x / 2}
        x2={m().x / 2}
        y1="2"
        y2={fin()}
      />
      <circle class="hoja-punta" cx={m().x / 2} cy={fin()} r="5" />
      <For each={props.lista()}>
        {(h, k) => {
          const tocable = () => props.tocable() && h.capa !== "value";
          const tocar = () => {
            if (tocable()) props.alTocar(h.capa);
          };
          return (
            <g
              class={`hoja ${tocable() ? "focus-ring" : ""}`}
              data-estado={estado(h)}
              data-tocable={tocable() ? "" : undefined}
              role={tocable() ? "button" : undefined}
              tabindex={tocable() ? 0 : undefined}
              aria-pressed={
                tocable() ? (h.encendida ? "true" : "false") : undefined
              }
              aria-label={`${NOMBRES[h.capa]}, ${h.texto}: ${palabra[estado(h)]}`}
              onClick={tocar}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  tocar();
                }
              }}
            >
              <polygon
                class="hoja-fondo"
                points={[
                  `${m().x + m().sk},${y(k())}`,
                  `${m().w - 2},${y(k())}`,
                  `${m().w - 2 - m().sk},${y(k()) + m().h}`,
                  `${m().x},${y(k()) + m().h}`,
                ].join(" ")}
              />
              <text
                x={m().x + m().sk + 8}
                y={y(k()) + m().h * 0.4}
                dominant-baseline="central"
                ref={styled(() => ({ "font-size": `${m().nombre}px` }))}
                class="fill-current font-semibold"
              >
                {NOMBRES[h.capa]}
              </text>
              <text
                x={m().x + m().sk + 8}
                y={y(k()) + m().h * 0.74}
                dominant-baseline="central"
                ref={styled(() => ({ "font-size": "12px" }))}
                class="fill-current opacity-70"
              >
                {palabra[estado(h)]}
              </text>
              <text
                x={m().w - m().sk - 12}
                y={y(k()) + m().h / 2}
                text-anchor="end"
                dominant-baseline="central"
                ref={styled(() => ({ "font-size": `${m().valor}px` }))}
                class="hoja-valor fill-current font-mono"
              >
                {h.texto}
              </text>
            </g>
          );
        }}
      </For>
    </svg>
  );
}

function usarRespuesta(
  espera: () => { respuesta: string; pista: string } | undefined,
  resolver: () => void,
  setAviso: (s: string) => void,
) {
  return (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
}

function ParteCapas() {
  const pasos = guionCapas();
  let raiz: HTMLDivElement | undefined;
  const [aviso, setAviso] = createSignal("");
  const [apagadas, setApagadas] = createSignal<ReadonlySet<Capa>>(new Set());
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => {
      setAviso("");
      setApagadas(new Set<Capa>());
    },
  });
  const capas = (): Capas => {
    const p = paso();
    if (!p.abierto) return p.capas;
    return Object.fromEntries(
      Object.entries(p.capas).filter(([c]) => !apagadas().has(c as Capa)),
    );
  };
  const veredicto = () => quienGana(capas());
  const lista = () => hojas(capas(), paso().muestras, paso().conGuardado);
  const tocar = (c: Capa) => {
    const nuevo = new Set(apagadas());
    if (nuevo.has(c)) nuevo.delete(c);
    else nuevo.add(c);
    setApagadas(nuevo);
  };
  let cifra: HTMLElement | undefined;
  createEffect(
    () => veredicto(),
    () => {
      destellar(cifra);
    },
    { defer: true },
  );
  const elegir = usarRespuesta(espera, resolver, setAviso);
  const oculto = () => Boolean(espera());
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Pila
        lista={lista}
        ganadora={() => (oculto() ? undefined : veredicto().capa)}
        tocable={() => Boolean(paso().abierto)}
        alTocar={tocar}
        angosto={angosto}
      />
      <p
        role="img"
        aria-label={
          oculto()
            ? "El valor final está oculto hasta que respondas"
            : `maximo vale ${veredicto().valor}, gana ${NOMBRES[veredicto().capa]}`
        }
        class="m-0 flex flex-wrap items-baseline justify-center gap-3 font-mono"
      >
        <span class="type-body text-muted-foreground">maximo =</span>
        <strong ref={cifra} class="inline-block text-4xl text-gold-text">
          {oculto() ? "?" : veredicto().valor}
        </strong>
      </p>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          ARCHIVOS_OPCION.map((texto, k) => ({
            texto,
            activa: paso().lineas.includes(k),
          }))
        }
      >
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          opciones={() => espera()?.opciones}
          alElegir={elegir}
          alReiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}

const RETOS_NDEBUG = [
  { id: "publicar", texto: "Un binario optimizado al máximo, sin el assert." },
  { id: "vigilado", texto: "Optimización 3 con el assert vivo." },
  { id: "simbolos", texto: "Con símbolos, optimizado y sin el assert." },
] as const;

function Bloque(props: {
  nombre: string;
  valor: string;
  activo: () => boolean;
}) {
  return (
    <div
      data-activa={props.activo() ? "" : undefined}
      class="escena-estacion flex flex-col gap-0.5 rounded-xl p-3"
    >
      <span class="font-mono type-caption text-muted-foreground">
        {props.nombre}
      </span>
      <span class="font-mono text-lg font-semibold">{props.valor}</span>
    </div>
  );
}

function ParteNdebug() {
  const pasos = guionNdebug();
  let raiz: HTMLDivElement | undefined;
  const [aviso, setAviso] = createSignal("");
  const [elegido, setElegido] = createSignal<{
    b: Buildtype;
    n: BNdebug;
  }>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => {
      setAviso("");
      setElegido(undefined);
    },
  });
  const abierto = () => Boolean(paso().abierto);
  const buildtype = () => elegido()?.b ?? paso().buildtype;
  const bNdebug = () => elegido()?.n ?? paso().bNdebug;
  const c = () => compilacion(buildtype(), bNdebug());
  const fijar = (b: Buildtype, n: BNdebug) => {
    setElegido({ b, n });
    const r = compilacion(b, n);
    const nuevos = new Set(logrados());
    if (r.optimization === "3" && !r.assertVivo) nuevos.add("publicar");
    if (r.optimization === "3" && r.assertVivo) nuevos.add("vigilado");
    if (r.debug && r.optimization !== "0" && !r.assertVivo)
      nuevos.add("simbolos");
    setLogrados(nuevos);
  };
  const oculto = () => Boolean(espera());
  const elegir = usarRespuesta(espera, resolver, setAviso);
  let linea: HTMLDivElement | undefined;
  createEffect(
    () => c().assertVivo,
    () => {
      destellar(linea);
    },
    { defer: true },
  );
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class={`grid gap-4 ${angosto() ? "" : "grid-cols-2"}`}>
        <div class="flex flex-col gap-2">
          <Selector
            etiqueta="buildtype"
            opciones={NOMBRES_BUILDTYPE}
            valor={buildtype}
            activo={abierto}
            alElegir={(b) => fijar(b, bNdebug())}
          />
          <div class="grid grid-cols-2 gap-2">
            <Bloque
              nombre="debug"
              valor={c().debug ? "sí" : "no"}
              activo={() => paso().foco === "buildtype"}
            />
            <Bloque
              nombre="optimization"
              valor={c().optimization}
              activo={() => paso().foco === "buildtype"}
            />
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <Selector
            etiqueta="b_ndebug"
            opciones={NOMBRES_NDEBUG}
            valor={bNdebug}
            activo={abierto}
            alElegir={(n) => fijar(buildtype(), n)}
          />
          <Bloque
            nombre="NDEBUG"
            valor={oculto() ? "?" : c().ndebug ? "definida" : "sin definir"}
            activo={() => paso().foco === "ndebug"}
          />
        </div>
      </div>
      <div
        ref={linea}
        data-muerto={!oculto() && !c().assertVivo ? "" : undefined}
        data-activa={paso().foco === "assert" ? "" : undefined}
        class="op-assert escena-estacion flex flex-wrap items-center justify-between gap-2 rounded-xl p-3"
      >
        <code class="font-mono text-lg sm:text-xl">assert(saldo &gt;= 0);</code>
        <span class="type-caption">
          {oculto() ? "?" : c().assertVivo ? "sigue vivo" : "desaparece"}
        </span>
      </div>
      <p class="m-0 font-mono type-caption break-words text-muted-foreground">
        c++{" "}
        {(oculto()
          ? c().banderas.filter((b) => b !== "-DNDEBUG")
          : c().banderas
        ).join(" ")}{" "}
        -c main.cpp
        <span class="font-sans"> (ilustrativo)</span>
      </p>
      <Show when={abierto()}>
        <div class="border-t border-border pt-3">
          <Retos retos={RETOS_NDEBUG} logrados={logrados} />
        </div>
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO_NDEBUG.map((texto, k) => ({
            texto,
            activa: paso().lineas.includes(k),
          }))
        }
      >
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          opciones={() => espera()?.opciones}
          alElegir={elegir}
          alReiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}

function Archivo(props: {
  nombre: string;
  lineas: () => readonly string[];
  foco: () => readonly number[];
  oculta?: () => readonly number[];
}) {
  return (
    <figure class="m-0 flex min-w-0 flex-1 flex-col gap-1">
      <figcaption class="font-mono type-caption text-muted-foreground">
        {props.nombre}
      </figcaption>
      <ol class="escena-codigo op-codigo m-0 flex min-w-0 flex-1 list-none flex-col justify-evenly rounded-2xl p-3 font-mono text-(--syntax-foreground)">
        <For each={props.lineas().map((_, k) => k)}>
          {(k) => (
            <li
              class="op-linea"
              data-foco={props.foco().includes(k) ? "" : undefined}
            >
              {props.oculta?.().includes(k) ? "?" : props.lineas()[k]}
            </li>
          )}
        </For>
      </ol>
    </figure>
  );
}

function CodigoRama(props: { banco: () => Banco; oculto: () => boolean }) {
  const r = () => correrBanco(props.banco());
  const arriba = () =>
    props.banco().estilo === "ifdef" ? "#ifdef METRICAS" : "#if METRICAS";
  const dicho = () => {
    if (props.oculto()) return "?";
    if (r().metricas === "no compila")
      return "no compila: #if necesita un valor";
    return r().metricas === "entra" ? "entra" : "no entra";
  };
  return (
    <div class="flex min-w-0 flex-wrap items-center gap-3">
      <div class="flex min-w-0 flex-[1_1_14rem]">
        <Archivo
          nombre="main.cpp"
          lineas={() => [arriba(), "  enviar_metricas();", "#endif"]}
          foco={() => []}
        />
      </div>
      <p class="m-0 min-w-0 flex-[1_1_8rem] type-body font-semibold">
        {dicho()}
      </p>
    </div>
  );
}

const RETOS_BANCO = [
  {
    id: "fantasma",
    texto: "Con metricas en false, consigue que las métricas entren.",
  },
  { id: "silencio", texto: "Consigue que METRICAS sea solo un comentario." },
  { id: "imprime", texto: "Haz que el programa imprima 1.2.0 en 50." },
  { id: "roto", texto: "Consigue que no compile por una macro sin valor." },
] as const;

function ParteBanco() {
  let raiz: HTMLDivElement | undefined;
  const [b, setB] = createSignal<Banco>(BANCO_INICIAL);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const angosto = usarAngosto(() => raiz);
  const r = () => correrBanco(b());
  const cambiar = (parte: Partial<Banco>) => {
    const nuevo = { ...b(), ...parte };
    setB(nuevo);
    const res = correrBanco(nuevo);
    const hechos = new Set(logrados());
    if (!nuevo.metricas && res.metricas === "entra") hechos.add("fantasma");
    if (nuevo.metodoMetricas === "olvidado") hechos.add("silencio");
    if (res.imprime === "1.2.0 en 50") hechos.add("imprime");
    if (res.metricas === "no compila") hechos.add("roto");
    setLogrados(hechos);
  };
  const relato = () => {
    if (!r().compila)
      return r().metricas === "no compila"
        ? "No compila: #define METRICAS no tiene valor, y #if lo necesita."
        : `No compila: sin comillas, ${b().idioma} es un nombre que nadie declaró.`;
    return `El programa imprimiría ${r().imprime}. Las métricas: ${r().metricas}.`;
  };
  return (
    <div
      ref={raiz}
      class="escena op-escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        class={`grid min-w-0 gap-x-4 gap-y-2 ${angosto() ? "grid-cols-1" : "grid-cols-2"}`}
      >
        <Selector
          etiqueta="idioma"
          opciones={["es", "en"] as const}
          valor={() => b().idioma}
          alElegir={(idioma) => cambiar({ idioma })}
        />
        <Selector
          etiqueta="conf para IDIOMA"
          opciones={["set", "set_quoted"] as const}
          valor={() => b().metodoIdioma}
          alElegir={(metodoIdioma) => cambiar({ metodoIdioma })}
        />
        <Selector
          etiqueta="maximo"
          opciones={[25, 50] as const}
          valor={() => b().maximo}
          alElegir={(maximo) => cambiar({ maximo })}
        />
        <Selector
          etiqueta="metricas"
          opciones={["true", "false"] as const}
          valor={() => String(b().metricas) as "true" | "false"}
          alElegir={(v) => cambiar({ metricas: v === "true" })}
        />
        <Selector
          etiqueta="conf para METRICAS"
          opciones={["set", "set10", "olvidado"] as const}
          valor={() => b().metodoMetricas}
          alElegir={(metodoMetricas) => cambiar({ metodoMetricas })}
        />
        <Selector
          etiqueta="en el código"
          opciones={["ifdef", "if"] as const}
          valor={() => b().estilo}
          alElegir={(estilo) => cambiar({ estilo })}
        />
      </div>
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <Archivo
          nombre="config.hpp.in"
          lineas={() => PLANTILLA}
          foco={() => []}
        />
        <Archivo
          nombre="build/proyecto_config.hpp"
          lineas={() => r().salida}
          foco={() => []}
        />
      </div>
      <CodigoRama banco={b} oculto={() => false} />
      <div class="border-t border-border pt-3">
        <Retos retos={RETOS_BANCO} logrados={logrados} />
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO_CONF(b()).map((texto) => ({ texto }))}
      >
        <Relato
          texto={relato}
          aviso={() => ""}
          alReiniciar={() => {
            setB(BANCO_INICIAL);
            setLogrados(new Set<string>());
          }}
        />
      </Lateral>
    </div>
  );
}

function PartePlantilla() {
  const pasos = guionPlantilla();
  let raiz: HTMLDivElement | undefined;
  const [aviso, setAviso] = createSignal("");
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => setAviso(""),
  });
  const oculto = () => Boolean(espera());
  const elegir = usarRespuesta(espera, resolver, setAviso);
  const r = () => correrBanco(paso().banco);
  return (
    <div
      ref={raiz}
      class="escena op-escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <Archivo
          nombre="config.hpp.in"
          lineas={() => PLANTILLA}
          foco={() => paso().foco}
        />
        <Archivo
          nombre="build/proyecto_config.hpp"
          lineas={() => r().salida}
          foco={() => paso().foco}
          oculta={() => (oculto() && !paso().conCodigo ? paso().foco : [])}
        />
      </div>
      <Show when={paso().conCodigo}>
        <CodigoRama banco={() => paso().banco} oculto={oculto} />
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO_CONF(paso().banco).map((texto) => ({ texto }))}
      >
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          opciones={() => espera()?.opciones}
          alElegir={elegir}
          alReiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}

function ParteRecorrido() {
  const pasos = guionRecorrido();
  let raiz: HTMLDivElement | undefined;
  const [aviso, setAviso] = createSignal("");
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => setAviso(""),
  });
  const alcance = () => ESTACIONES.findIndex((e) => e.id === paso().hasta);
  const elegir = usarRespuesta(espera, resolver, setAviso);
  return (
    <div
      ref={raiz}
      class="escena op-escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <ol
        class={`m-0 grid min-w-0 flex-1 auto-rows-fr list-none gap-2 p-0 ${angosto() ? "grid-cols-1" : "grid-cols-2"}`}
      >
        <For each={ESTACIONES}>
          {(e, k) => (
            <li
              data-activa={k() === alcance() ? "" : undefined}
              data-futura={k() > alcance() ? "" : undefined}
              data-rechazo={
                paso().rechazado && k() === alcance() ? "" : undefined
              }
              aria-current={k() === alcance() ? "step" : undefined}
              class="op-estacion escena-estacion flex min-w-0 flex-col justify-center gap-1 rounded-xl p-3 sm:p-4"
            >
              <span class="type-body-sm text-muted-foreground">
                {k() + 1}. {e.nombre}
                {paso().rechazado && k() === alcance() ? ": rechazado" : ""}
              </span>
              <span class="font-mono text-sm font-semibold sm:text-lg">
                {k() <= alcance() ? e.linea(paso().valor) : "…"}
              </span>
            </li>
          )}
        </For>
        <li
          data-futura={paso().imprime ? undefined : ""}
          class="op-estacion escena-estacion flex min-w-0 flex-col justify-center gap-1 rounded-xl p-3 sm:p-4"
        >
          <span class="type-body-sm text-muted-foreground">
            Pantalla (según el modelo)
          </span>
          <span class="font-mono text-sm font-semibold sm:text-lg">
            {paso().imprime ?? "…"}
          </span>
        </li>
      </ol>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          ESTACIONES.map((e, k) => ({
            texto: e.linea(paso().valor),
            activa: k === alcance(),
          }))
        }
      >
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          opciones={() => espera()?.opciones}
          alElegir={elegir}
          alReiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}

export default function EscenaOpciones(props: { capitulo: CapituloOpciones }) {
  return (
    <Switch>
      <Match when={props.capitulo === "quien-gana"}>
        <ParteCapas />
      </Match>
      <Match when={props.capitulo === "ndebug"}>
        <ParteNdebug />
      </Match>
      <Match when={props.capitulo === "plantilla"}>
        <PartePlantilla />
      </Match>
      <Match when={props.capitulo === "recorrido"}>
        <ParteRecorrido />
      </Match>
      <Match when={props.capitulo === "libre"}>
        <ParteBanco />
      </Match>
    </Switch>
  );
}
