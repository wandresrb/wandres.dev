/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  MESON_BUILD,
  RESULTADOS,
  SEGUNDOS_POR_TURNO,
  correrTaller,
  cuentaVacia,
  esMalo,
  guion,
  marcador,
  type Capitulo,
  type Cobertura,
  type Corrida,
  type Fila,
  type LineaConsola,
  type Prueba,
  type Resultado,
  type TareaPrueba,
  type Taller,
} from "@lib/study/escenas/meson-pruebas";
import type { Estado } from "@lib/study/escenas/meson-ninja";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Relato, Retos, Selector, usarAngosto, usarGuion } from "./meson-comun";

const NUCLEOS = [1, 2, 4] as const;
const SUITES = ["todas", "rapida", "lenta"] as const;
const ANCHO = 760;
const ANGOSTO = 340;
const ALTO = 560;

const RETOS = [
  { id: "corte", texto: "Haz que Meson mate una prueba por tiempo." },
  { id: "choque", texto: "Haz que dos pruebas choquen por el puerto." },
  { id: "verde", texto: "Consigue que todas pasen, sin FAIL ni TIMEOUT." },
  { id: "breve", texto: "Corre solo las rápidas en un turno." },
] as const;

const estadoDe = (t: TareaPrueba, ahora: number): Estado => {
  if (t.fin > ahora) return "corriendo";
  if (t.resultado && esMalo(t.resultado)) return "sucio";
  return t.resultado === "SKIP" ? "listo" : "hecho";
};

const rotulo = (t: TareaPrueba, ahora: number) => {
  if (t.fin > ahora) return "corre";
  if (!t.resultado) return "listo";
  return t.motivo === "choque" ? "FAIL choque" : t.resultado;
};

function Barra(props: {
  tarea: TareaPrueba;
  ahora: () => number;
  caja: () => { x: number; y: number; w: number; h: number };
  angosto: () => boolean;
}) {
  let el: SVGRectElement | undefined;
  const estado = () => estadoDe(props.tarea, props.ahora());
  const letra = () => (props.angosto() ? "text-[12px]" : "text-[18px]");
  const salto = () => (props.angosto() ? 8 : 13);
  createEffect(
    () => estado(),
    (e, antes) => {
      if (!el || antes === e || reducido()) return;
      gsap.fromTo(
        el,
        { scale: 1.04 },
        {
          scale: 1,
          duration: 0.3,
          ease: "back.out(2)",
          transformOrigin: "50% 50%",
          clearProps: "transform",
        },
      );
    },
  );
  return (
    <g class="grafo-grupo" data-estado={estado()}>
      <rect
        ref={el}
        class="grafo-nodo"
        x={props.caja().x}
        y={props.caja().y}
        width={props.caja().w}
        height={props.caja().h}
        rx="10"
      />
      <text
        x={props.caja().x + props.caja().w / 2}
        y={props.caja().y + props.caja().h / 2 - salto()}
        text-anchor="middle"
        dominant-baseline="central"
        class={`fill-current font-mono font-semibold ${letra()}`}
      >
        {props.tarea.nombre}
      </text>
      <text
        x={props.caja().x + props.caja().w / 2}
        y={props.caja().y + props.caja().h / 2 + salto()}
        text-anchor="middle"
        dominant-baseline="central"
        class={`fill-current font-mono ${letra()}`}
      >
        {rotulo(props.tarea, props.ahora())}
      </text>
    </g>
  );
}

function Carriles(props: {
  corrida: () => Corrida;
  ahora: () => number;
  angosto: () => boolean;
}) {
  const turnos = () => Math.max(props.corrida().turnos, 1);
  const j = () => props.corrida().j;
  const ancho = () => (props.angosto() ? ANGOSTO : ANCHO);
  const cabecera = () => (props.angosto() ? 24 : 40);
  const fondo = () =>
    props.angosto() ? Math.max(turnos() * 46, 320) : ALTO - cabecera();
  const alto = () => cabecera() + fondo();
  const paso = () => fondo() / turnos();
  const carril = () => ancho() / j();
  const caja = (nucleo: number, inicio: number, fin: number) => ({
    x: nucleo * carril() + 3,
    y: cabecera() + inicio * paso() + 3,
    w: carril() - 6,
    h: (fin - inicio) * paso() - 6,
  });
  const vistas = () =>
    props.corrida().tareas.filter((t) => t.inicio <= props.ahora());
  const reservas = () =>
    vistas()
      .filter((t) => t.sola)
      .flatMap((t) =>
        Array.from({ length: j() - 1 }, (_, n) => caja(n + 1, t.inicio, t.fin)),
      );
  const cursor = () => cabecera() + Math.min(props.ahora(), turnos()) * paso();
  const resumen = () => {
    const c = props.corrida();
    const m = marcador(c, props.ahora());
    return `${c.tareas.length} tareas en ${c.turnos} turnos con ${c.j} núcleos. Turno ${props.ahora()}. ${RESULTADOS.map((r) => `${r}: ${m[r]}`).join(", ")}.`;
  };
  return (
    <svg
      role="img"
      aria-label={resumen()}
      viewBox={`0 0 ${ancho()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For keyed={false} each={Array.from({ length: j() }, (_, n) => n)}>
        {(n) => (
          <text
            x={(n() + 0.5) * carril()}
            y={cabecera() / 2}
            text-anchor="middle"
            dominant-baseline="central"
            class={`fill-current font-mono ${props.angosto() ? "text-[12px]" : "text-[18px]"}`}
          >
            núcleo {n() + 1}
          </text>
        )}
      </For>
      <For each={reservas()}>
        {(r) => (
          <rect
            class="carril-reserva"
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            rx="10"
          />
        )}
      </For>
      <For each={vistas()}>
        {(t) => (
          <Barra
            tarea={t}
            ahora={props.ahora}
            caja={() => caja(t.nucleo, t.inicio, t.fin)}
            angosto={props.angosto}
          />
        )}
      </For>
      <line
        class="carril-ahora"
        x1={0}
        y1={cursor()}
        x2={ancho()}
        y2={cursor()}
      />
    </svg>
  );
}

function Marcador(props: { cuenta: () => Record<Resultado, number> }) {
  const visibles = () =>
    RESULTADOS.filter((r, k) => k < 4 || props.cuenta()[r] > 0);
  return (
    <dl class="m-0 grid grid-cols-[repeat(auto-fit,minmax(6.75rem,1fr))] gap-1.5">
      <For each={visibles()}>
        {(r) => (
          <div
            data-ocupada={props.cuenta()[r] > 0 ? "" : undefined}
            class="turno-celda flex flex-col items-center rounded-lg py-1.5"
          >
            <dt class="font-mono type-caption">{r}</dt>
            <dd class="m-0 font-mono text-lg font-semibold">
              {props.cuenta()[r]}
            </dd>
          </div>
        )}
      </For>
    </dl>
  );
}

function Lista(props: {
  lista: () => readonly Prueba[];
  elegidas: () => readonly string[] | undefined;
}) {
  return (
    <ul
      aria-label="Pruebas declaradas"
      class="m-0 grid flex-1 list-none auto-rows-fr grid-cols-1 gap-2 p-0 sm:grid-cols-2"
    >
      <For each={props.lista()}>
        {(p) => (
          <li
            data-ocupada={props.elegidas()?.includes(p.nombre) ? "" : undefined}
            class="turno-celda flex min-h-16 flex-col justify-center rounded-xl px-4 py-3"
          >
            <span class="font-mono text-lg font-semibold">{p.nombre}</span>
            <span class="font-mono type-caption text-muted-foreground">
              {p.programa}
              {p.args?.length ? ` ${p.args.join(" ")}` : ""}
              {p.suites?.length ? ` · ${p.suites.join(", ")}` : ""}
              {p.isParallel === false ? " · sola" : ""}
              {p.priority ? ` · priority ${p.priority}` : ""}
            </span>
            <Show when={props.elegidas()}>
              <span class="sr-only">
                {props.elegidas()!.includes(p.nombre) ? "Elegida." : "Fuera."}
              </span>
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
}

function Filas(props: { filas: () => readonly Fila[] }) {
  return (
    <ol
      aria-label="Programas y resultados"
      class="m-0 flex flex-1 list-none flex-col justify-center gap-2 p-0"
    >
      <For each={props.filas()}>
        {(f) => (
          <li class="turno-celda flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl px-4 py-2">
            <span class="min-w-0 font-mono text-sm [overflow-wrap:anywhere]">
              {f.declaracion}
            </span>
            <span class="font-mono text-sm whitespace-nowrap">
              sale con {f.codigo}: {f.resultado ?? "¿?"}
            </span>
          </li>
        )}
      </For>
    </ol>
  );
}

function Consola(props: {
  titulo: string;
  lineas: () => readonly LineaConsola[];
}) {
  return (
    <figure class="m-0 flex min-h-80 flex-1 flex-col gap-2">
      <figcaption class="type-label text-muted-foreground">
        {props.titulo}
      </figcaption>
      <ol
        aria-label={props.titulo}
        class="prueba-consola relative m-0 flex flex-1 list-none flex-col justify-center gap-1 overflow-x-auto rounded-2xl p-4 font-mono text-sm sm:text-lg"
      >
        <Show
          when={props.lineas().length}
          fallback={
            <li class="text-muted-foreground">Todavía no corre nada.</li>
          }
        >
          <For each={props.lineas()}>
            {(l) => (
              <li
                data-tono={l.tono}
                aria-current={l.activa ? "step" : undefined}
                class="prueba-linea rounded px-2 whitespace-pre"
              >
                {l.texto}
                <Show when={l.tono === "mal" || l.tono === "bien"}>
                  <span class="sr-only">
                    {l.tono === "mal" ? " Mal." : " Bien."}
                  </span>
                </Show>
              </li>
            )}
          </For>
        </Show>
      </ol>
    </figure>
  );
}

function Repeticiones(props: {
  total: number;
  resultados: () => readonly Resultado[];
}) {
  const celdas = () => Array.from({ length: props.total }, (_, k) => k);
  const columnas = () => (props.total === 1 ? "grid-cols-1" : "grid-cols-5");
  return (
    <ol
      aria-label={`${props.resultados().length} de ${props.total} corridas`}
      class={`m-0 grid flex-1 list-none auto-rows-fr gap-2 p-0 ${columnas()}`}
    >
      <For each={celdas()}>
        {(k) => {
          const r = () => props.resultados()[k];
          return (
            <li
              data-ocupada={r() === "OK" ? "" : undefined}
              data-fallo={r() && esMalo(r()!) ? "" : undefined}
              class="turno-celda flex min-h-16 flex-col items-center justify-center rounded-xl font-mono"
            >
              <span class="type-caption text-muted-foreground">{k + 1}</span>
              <span class="text-base font-semibold sm:text-lg">
                {r() ?? "—"}
              </span>
              <Show when={!r()}>
                <span class="sr-only">No corre.</span>
              </Show>
            </li>
          );
        }}
      </For>
    </ol>
  );
}

function Cubiertas(props: { c: () => Cobertura }) {
  return (
    <div class="flex min-h-80 flex-1 flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <ul class="m-0 flex list-none flex-wrap gap-2 p-0">
          <For each={props.c().pruebas}>
            {(p) => (
              <li class="turno-celda rounded-full px-3 py-1 font-mono type-body-sm">
                {p.nombre} · {p.comprueba ? "comprueba" : "no comprueba"}
              </li>
            )}
          </For>
        </ul>
        <strong class="font-mono text-2xl sm:text-3xl" aria-live="polite">
          {props.c().lineas.some((l) => l.cubierta)
            ? `${props.c().porcentaje} %`
            : "¿?"}
        </strong>
      </div>
      <ol
        aria-label="Líneas de recortar"
        class="prueba-consola relative m-0 flex flex-1 list-none flex-col justify-center gap-1 overflow-x-auto rounded-2xl p-4 font-mono text-sm sm:text-lg"
      >
        <For each={props.c().lineas}>
          {(l) => (
            <li
              data-tono={l.ejecutable ? undefined : "tenue"}
              data-cubierta={l.cubierta ? "" : undefined}
              class="prueba-linea rounded px-2 whitespace-pre"
            >
              {l.texto}
              <Show when={l.ejecutable}>
                <span class="sr-only">
                  {l.cubierta ? " Ejecutada." : " No ejecutada."}
                </span>
              </Show>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}

export default function EscenaPruebas(props: { capitulo: Capitulo | "libre" }) {
  const libre = props.capitulo === "libre";
  const capitulo = props.capitulo === "libre" ? "declarar" : props.capitulo;
  const [j, setJ] = createSignal(2);
  const [pasos, setPasos] = createSignal(guion(capitulo, 2));
  const [aviso, setAviso] = createSignal("");
  const [taller, setTaller] = createSignal<Taller>({
    j: 2,
    suite: "",
    aparte: false,
    conTimeout: false,
  });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { i, paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos,
    libre,
    alMoverse: () => setAviso(""),
  });

  const propia = createMemo(() => correrTaller(taller()));
  const corrida = () => (libre ? propia() : paso().corrida);
  const ahora = () => (libre ? propia().turnos : paso().ahora);
  const cuenta = () => {
    const filas = libre ? undefined : paso().filas;
    if (filas) {
      const c = cuentaVacia();
      for (const f of filas) if (f.resultado) c[f.resultado] += 1;
      return c;
    }
    const k = corrida();
    return k ? marcador(k, ahora()) : cuentaVacia();
  };
  const cola = () => corrida()?.tareas.filter((t) => t.inicio > ahora()) ?? [];

  const lograr = (id: string) =>
    setLogrados((antes) => (antes.has(id) ? antes : new Set([...antes, id])));
  createEffect(
    () => (libre ? { p: propia(), suite: taller().suite } : undefined),
    (estado) => {
      if (!estado) return;
      const { tareas, turnos } = estado.p;
      if (tareas.some((t) => t.resultado === "TIMEOUT")) lograr("corte");
      if (tareas.some((t) => t.motivo === "choque")) lograr("choque");
      if (
        !estado.suite &&
        tareas.every((t) => !t.resultado || !esMalo(t.resultado))
      )
        lograr("verde");
      if (estado.suite === "rapida" && turnos === 1) lograr("breve");
    },
  );

  const cambiar = (c: Partial<Taller>) => setTaller({ ...taller(), ...c });
  const elegirNucleos = (n: number) => {
    setJ(n);
    setPasos(guion(capitulo, n));
    reiniciar();
  };
  const responder = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const volver = () => {
    if (libre) setTaller({ j: 2, suite: "", aparte: false, conTimeout: false });
    else reiniciar();
    setAviso("");
  };

  const codigo = () => {
    const comando = libre
      ? `meson test -j ${taller().j}${taller().suite ? ` --suite ${taller().suite}` : ""}`
      : paso().comando;
    return [
      ...(libre ? MESON_BUILD : (paso().codigo ?? MESON_BUILD)).map(
        (texto, k) => ({
          texto,
          activa: !libre && paso().lineas.includes(k),
        }),
      ),
      ...(comando ? [{ texto: comando, activa: true }] : []),
    ];
  };
  const relato = () => {
    if (!libre) return paso().texto;
    const c = propia();
    const m = marcador(c, c.turnos);
    return `${c.turnos} turnos con ${c.j} núcleos. ${m.OK} OK, ${m.FAIL} FAIL y ${m.TIMEOUT} TIMEOUT.`;
  };

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={props.capitulo === "tiempos"}>
        <Selector
          etiqueta="meson test -j"
          opciones={NUCLEOS}
          valor={j}
          alElegir={elegirNucleos}
        />
      </Show>
      <Show when={libre}>
        <div class="flex flex-col gap-3">
          <Selector
            etiqueta="meson test -j"
            opciones={NUCLEOS}
            valor={() => taller().j as (typeof NUCLEOS)[number]}
            alElegir={(n) => cambiar({ j: n })}
          />
          <Selector
            etiqueta="--suite"
            opciones={SUITES}
            valor={() => taller().suite || "todas"}
            alElegir={(s) => cambiar({ suite: s === "todas" ? "" : s })}
          />
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={taller().aparte ? "true" : "false"}
              class={taller().aparte ? PRINCIPAL : BOTON}
              onClick={() => cambiar({ aparte: !taller().aparte })}
            >
              red: is_parallel: false
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={taller().conTimeout ? "true" : "false"}
              class={taller().conTimeout ? PRINCIPAL : BOTON}
              onClick={() => cambiar({ conTimeout: !taller().conTimeout })}
            >
              red: timeout: 120
            </button>
          </div>
        </div>
      </Show>

      <Show when={!libre && paso().lista} keyed>
        {(lista) => (
          <Lista lista={() => lista} elegidas={() => paso().elegidas} />
        )}
      </Show>
      <Show when={!libre && paso().consola} keyed>
        {(c) => <Consola titulo={c.titulo} lineas={() => c.lineas} />}
      </Show>
      <Show when={!libre && paso().filas} keyed>
        {(filas) => <Filas filas={() => filas} />}
      </Show>
      <Show when={!libre && paso().repeticiones} keyed>
        {(r) => (
          <Repeticiones total={r.total} resultados={() => r.resultados} />
        )}
      </Show>
      <Show when={!libre && paso().cobertura} keyed>
        {(c) => <Cubiertas c={() => c} />}
      </Show>

      <Show when={corrida()}>
        <Carriles corrida={() => corrida()!} ahora={ahora} angosto={angosto} />
        <p class="m-0 type-caption text-muted-foreground">
          Turnos del modelo: cada uno vale {SEGUNDOS_POR_TURNO} segundos.
          <Show when={cola().length}>
            {" "}
            En cola:{" "}
            {cola()
              .map((t) => t.nombre)
              .join(", ")}
            .
          </Show>
        </p>
      </Show>

      <Show when={corrida() || (!libre && paso().filas)}>
        <Marcador cuenta={cuenta} />
      </Show>

      <Show when={libre}>
        <div class="border-t border-border pt-4">
          <Retos retos={RETOS} logrados={logrados} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={codigo}>
        <Relato
          texto={relato}
          aviso={aviso}
          opciones={() => espera()?.opciones}
          alElegir={responder}
          alReiniciar={volver}
        >
          <span class="sr-only">
            Paso {libre ? 1 : i() + 1} de {libre ? 1 : pasos().length}
          </span>
        </Relato>
      </Lateral>
    </div>
  );
}
