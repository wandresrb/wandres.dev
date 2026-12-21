/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
  type Component,
} from "solid-js";
import { Dynamic } from "@solidjs/web";
import {
  CODIGO_CONJUNTO,
  INTERFAZ,
  codigoPar,
  guionConjunto,
  guionPar,
  parNuevo,
  pasosDeOperacion,
  tablaConjuntos,
  type Capitulo as CapituloGuion,
  type CapituloPar,
  type FilaMarcador,
  type PasoConjunto,
  type PasoPar,
} from "@lib/study/escenas/interfaz-guiones";
import {
  LINEA_NUEVA,
  PANTALLA,
  costosDe,
  fichaDe,
  guionCambiar,
  guionFicha,
  type PasoCambiar,
  type PasoFicha,
} from "@lib/study/escenas/interfaz-cambio";
import {
  CAPACIDAD,
  M_CONJUNTO,
  SITIOS,
  ganador,
  sitiosATocar,
  sitiosDeUso,
  type NombreConjunto,
  type Op,
  type Rep,
} from "@lib/study/escenas/interfaz-y-costo";
import { BOTON, Lateral, PRINCIPAL, reducido, type LineaCodigo } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Caja, Casillas, Mapa, Marcador, Rotulo } from "./interfaz-figura";
import { CAMPO, Estacion, Ficha, type Lugar } from "./piezas-pila-cola";

export type Capitulo = CapituloGuion;

function usarAngosto(raiz: () => HTMLElement | undefined) {
  const [angosto, setAngosto] = createSignal(false);
  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const medir = () => setAngosto(el.clientWidth < 640);
    medir();
    const o = new ResizeObserver(medir);
    o.observe(el);
    return () => o.disconnect();
  });
  return angosto;
}

const RETOS_PAR = [
  { id: "casilleros", texto: "Haz una petición que ganen los casilleros." },
  { id: "notas", texto: "Haz una petición que ganen las notas." },
  { id: "empate", texto: "Consigue un empate." },
  {
    id: "doble",
    texto: "Encuentra una que a las notas les cueste más del doble.",
  },
] as const;

type ClaseLibre = Op["op"];

const PETICIONES: readonly {
  clase: ClaseLibre;
  nombre: string;
  campo?: "i" | "x";
}[] = [
  { clase: "leer", nombre: "leer(i)", campo: "i" },
  { clase: "contiene", nombre: "contiene(x)", campo: "x" },
  { clase: "agregar", nombre: "agregar(x)", campo: "x" },
  { clase: "agregar-inicio", nombre: "agregar_inicio(x)", campo: "x" },
  { clase: "quitar-primero", nombre: "quitar_primero()" },
  { clase: "leer-todos", nombre: "leer todos, uno por uno" },
];

function EscenaPar(props: { capitulo: CapituloPar }) {
  let raiz: HTMLDivElement | undefined;
  let par = parNuevo();
  const libre = props.capitulo === "libre";
  const r = usarRecorrido<PasoPar>({
    raiz: () => raiz,
    inicial: () => guionPar(props.capitulo, par),
    libre,
    tiempo: 1500,
  });
  const angosto = usarAngosto(() => raiz);
  const [clase, setClase] = createSignal<ClaseLibre>("leer");
  const [valor, setValor] = createSignal(2);
  const [error, setError] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [marcador, setMarcador] = createSignal<readonly FilaMarcador[]>([]);

  const lado = (l: PasoPar["a"]) => (r.espera() ? undefined : l);

  const lineas = (): readonly LineaCodigo[] => {
    const p = r.paso();
    if (!p.clase)
      return INTERFAZ.map((texto, k) => ({ texto, activa: k === p.linea }));
    const c = codigoPar(p.clase);
    const activa = (k: number, l: PasoPar["a"]) =>
      !r.espera() && !l?.listo && l?.linea === k;
    return [
      { texto: "# casilleros" },
      ...c.casilleros.map((texto, k) => ({ texto, activa: activa(k, p.a) })),
      { texto: "# notas" },
      ...c.notas.map((texto, k) => ({ texto, activa: activa(k, p.b) })),
    ];
  };

  const lograr = (ids: string[]) =>
    setLogrados(new Set([...logrados(), ...ids]));
  const correr = () => {
    const c = clase();
    const v = valor();
    const pide = PETICIONES.find((p) => p.clase === c)!;
    if (!par.n && c !== "agregar" && c !== "agregar-inicio")
      return void setError("Está vacía: agrega algo primero.");
    if (par.n >= CAPACIDAD && (c === "agregar" || c === "agregar-inicio"))
      return void setError(
        `Solo hay ${CAPACIDAD} casilleros. Quita alguno primero.`,
      );
    if (pide.campo === "i" && (v < 0 || v >= par.n))
      return void setError(`Las posiciones van de 0 a ${par.n - 1}.`);
    setError("");
    const op: Op =
      c === "leer"
        ? { op: c, i: v }
        : c === "contiene" || c === "agregar" || c === "agregar-inicio"
          ? { op: c, x: v }
          : { op: c };
    const { pasos, fila } = pasosDeOperacion(par, op, marcador(), {
      predecir: true,
    });
    setMarcador(pasos.at(-1)!.marcador);
    lograr([
      ganador(fila.a, fila.b),
      ...(fila.b > fila.a * 2 ? ["doble"] : []),
    ]);
    r.agregar(pasos);
  };
  const reiniciar = () => {
    par = parNuevo();
    setMarcador([]);
    r.poner(guionPar(props.capitulo, par));
  };

  const activa = (rep: Rep, l: PasoPar["a"]) =>
    r.paso().señala === rep ||
    (Boolean(lado(l)) && !l?.listo && Boolean(r.paso().peticion));
  const campo = () => PETICIONES.find((p) => p.clase === clase())?.campo;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show
        when={r.paso().vista === "par"}
        fallback={
          <Caja
            peticion={r.espera() ? undefined : r.paso().peticion}
            respuesta={r.espera() ? undefined : r.paso().respuesta}
            secuencia={r.paso().secuencia}
            conPosiciones={Boolean(r.paso().conPosiciones)}
          />
        }
      >
        <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
          <Estacion
            nombre="Petición"
            valor={r.paso().peticion ?? "·"}
            activa={Boolean(r.paso().peticion)}
          />
          <Estacion
            nombre="Respuesta"
            valor={(!r.espera() && r.paso().respuesta) || "·"}
          />
        </div>
        <div
          class={[
            "grid flex-1 content-center items-start gap-3",
            angosto() ? "grid-cols-1" : "grid-cols-2",
          ]}
        >
          <section aria-label="Casilleros" class="flex flex-col gap-2">
            <Rotulo
              nombre="Casilleros"
              detalle="un array"
              pasos={lado(r.paso().a)?.pasos}
              activa={activa("casilleros", r.paso().a)}
              listo={Boolean(lado(r.paso().a)?.listo)}
            />
            <Casillas foto={r.paso().foto} lado={lado(r.paso().a)} />
          </section>
          <section aria-label="Notas" class="flex flex-col gap-2">
            <Rotulo
              nombre="Notas"
              detalle="una lista enlazada"
              pasos={lado(r.paso().b)?.pasos}
              activa={activa("notas", r.paso().b)}
              listo={Boolean(lado(r.paso().b)?.listo)}
            />
            <Mapa foto={r.paso().foto} lado={lado(r.paso().b)} />
          </section>
        </div>
        <Marcador
          filas={
            r.espera()
              ? (r.pasos()[r.i() - 1]?.marcador ?? [])
              : r.paso().marcador
          }
        />
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              correr();
            }}
          >
            <label class="flex min-w-40 flex-1 flex-col gap-1 type-caption">
              Petición
              <select
                class={CAMPO}
                value={clase()}
                onChange={(e) => setClase(e.currentTarget.value as ClaseLibre)}
              >
                <For each={PETICIONES}>
                  {(p) => <option value={p.clase}>{p.nombre}</option>}
                </For>
              </select>
            </label>
            <Show when={campo()} keyed>
              {(c) => (
                <label class="flex w-20 flex-col gap-1 type-caption">
                  {c}
                  <input
                    type="number"
                    min="0"
                    max="99"
                    class={CAMPO}
                    value={valor()}
                    onInput={(e) => setValor(Number(e.currentTarget.value))}
                  />
                </label>
              )}
            </Show>
            <button
              type="submit"
              class={PRINCIPAL}
              disabled={Boolean(r.espera())}
            >
              Pedir
            </button>
          </form>
          <Show when={error()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {error()}
            </p>
          </Show>
          <Retos retos={RETOS_PAR} logrados={logrados()} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Show when={libre} fallback={<Decir recorrido={r} />}>
          <Decir recorrido={r} reiniciar={reiniciar} />
        </Show>
      </Lateral>
    </div>
  );
}

const FILAS: readonly { id: NombreConjunto; nombre: string }[] = [
  { id: "sinOrden", nombre: "Array sin orden" },
  { id: "ordenado", nombre: "Array ordenado" },
  { id: "hash", nombre: `${M_CONJUNTO} cajones` },
];

const FILA_ALTO = 98;
const HUECO = 48;

function EscenaConjunto() {
  let raiz: HTMLDivElement | undefined;
  const guion = guionConjunto();
  const r = usarRecorrido<PasoConjunto>({
    raiz: () => raiz,
    inicial: () => guion,
    tiempo: 1500,
  });
  const tabla = tablaConjuntos();
  const visto = () => r.paso();

  const lugarDe = (id: NombreConjunto, v: number): Lugar | undefined => {
    const k = FILAS.findIndex((f) => f.id === id);
    const y = k * FILA_ALTO + 26;
    const f = visto().foto;
    if (id === "hash") {
      const c = f.hash.findIndex((caj) => caj.includes(v));
      if (c < 0) return undefined;
      return { x: 2 + c * HUECO, y, w: HUECO - 4, h: 44 };
    }
    const i = (id === "sinOrden" ? f.sinOrden : f.ordenado).indexOf(v);
    return i < 0 ? undefined : { x: 2 + i * HUECO, y, w: HUECO - 4, h: 44 };
  };
  const claves = createMemo(() => {
    const todas = new Set<string>();
    for (const p of guion) {
      for (const v of p.foto.sinOrden) todas.add(`sinOrden|${v}`);
      for (const v of p.foto.ordenado)
        if (v !== null) todas.add(`ordenado|${v}`);
      for (const v of p.foto.hash.flat()) todas.add(`hash|${v}`);
    }
    return [...todas];
  });
  const lineas = () => {
    const op = r.paso().op;
    return op
      ? CODIGO_CONJUNTO[op].map((texto) => ({ texto, activa: false }))
      : [
          { texto: "añadir(x)    # lo guarda, sin repetir" },
          { texto: "contiene(x)  # sí, si x está" },
          { texto: "quitar(x)    # lo saca" },
        ];
  };
  const cuenta = (id: NombreConjunto) =>
    r.espera() ? undefined : r.paso().cuentas?.[id];
  const descripcion = () => {
    const f = visto().foto;
    return `Sin orden: ${f.sinOrden.join(", ")}. Ordenado: ${f.ordenado.filter((v) => v !== null).join(", ")}. Cajones: ${f.hash
      .map((c, k) => `${k}: ${c.join(" ") || "vacío"}`)
      .join("; ")}.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Estacion
        nombre="Petición, la misma para las tres"
        valor={r.paso().peticion ?? "·"}
        activa={Boolean(r.paso().peticion)}
      />
      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${HUECO * 7 + 2} ${FILA_ALTO * 3}`}
        class="mx-auto h-auto w-full max-w-xl text-foreground"
      >
        <For each={FILAS}>
          {(f, k) => {
            const y = k() * FILA_ALTO;
            const señalada = () => r.paso().señala === f.id;
            const cajon = () =>
              r.espera() ? undefined : r.paso().miras[f.id]?.cajon;
            return (
              <g>
                <text
                  x="2"
                  y={y + 16}
                  class={[
                    "text-[14px]",
                    señalada()
                      ? "fill-foreground font-semibold"
                      : "fill-muted-foreground",
                  ]}
                >
                  {f.nombre}
                </text>
                <text
                  x={HUECO * 7}
                  y={y + 16}
                  text-anchor="end"
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {cuenta(f.id) === undefined ? "" : `${cuenta(f.id)} pasos`}
                </text>
                <For each={[0, 1, 2, 3, 4, 5, 6]}>
                  {(c) => (
                    <g>
                      <rect
                        x={2 + c * HUECO}
                        y={y + 26}
                        width={HUECO - 4}
                        height="44"
                        rx="8"
                        data-foco={cajon() === c ? "" : undefined}
                        stroke-dasharray={f.id === "hash" ? undefined : "4 4"}
                        class={
                          f.id === "hash"
                            ? "escena-cubeta"
                            : "fill-none stroke-border"
                        }
                      />
                      <text
                        x={2 + c * HUECO + (HUECO - 4) / 2}
                        y={y + 84}
                        text-anchor="middle"
                        class="fill-muted-foreground font-mono text-[12px]"
                      >
                        {c}
                      </text>
                    </g>
                  )}
                </For>
              </g>
            );
          }}
        </For>
        <For each={claves()}>
          {(clave) => {
            const [id, texto] = clave.split("|") as [NombreConjunto, string];
            const v = Number(texto);
            return (
              <Ficha
                lugar={() => lugarDe(id, v)}
                nace={() => ({
                  x: lugarDe(id, v)?.x ?? 2,
                  y: (lugarDe(id, v)?.y ?? 0) - 14,
                })}
                texto={() => texto}
                foco={() => !r.espera() && r.paso().miras[id]?.mira === v}
                elegible={() => false}
                tocar={() => undefined}
                etiqueta={() => `Valor ${texto}`}
              />
            );
          }}
        </For>
      </svg>

      <table class="block w-full overflow-x-auto text-left text-sm">
        <caption class="sr-only">
          Pasos medidos con 1000 valores en cada forma.
        </caption>
        <thead class="type-caption text-muted-foreground">
          <tr>
            <th scope="col" class="px-2 py-1 font-normal">
              Con 1000 valores
            </th>
            <th scope="col" class="px-2 py-1 font-normal">
              contiene
            </th>
            <th scope="col" class="px-2 py-1 font-normal">
              añadir
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={tabla}>
            {(f) => (
              <tr class="border-t border-border">
                <th scope="row" class="px-2 py-1 font-normal">
                  {f.nombre}
                  <Show when={r.paso().filas > 0}>
                    <span class="block type-caption text-muted-foreground">
                      {f.queda}
                    </span>
                  </Show>
                </th>
                <td class="px-2 py-1 font-mono text-xs sm:text-sm">
                  {r.paso().filas > 0 ? f.contiene : "·"}
                </td>
                <td class="px-2 py-1 font-mono text-xs sm:text-sm">
                  {r.paso().filas > 0 ? f.anadir : "·"}
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

function Sitios(props: { tocados: number; alerta: boolean }) {
  let el: HTMLOListElement | undefined;
  createEffect(
    () => props.tocados,
    () => {
      if (!el || reducido()) return;
      gsap.fromTo(
        el.children,
        { scale: 0.8 },
        {
          scale: 1,
          duration: 0.3,
          stagger: { amount: 0.5, from: "start" },
          ease: "back.out(2)",
        },
      );
    },
    { defer: true },
  );
  onCleanup(() => el && gsap.killTweensOf(el.children));
  const tono = (k: number) =>
    k >= props.tocados
      ? "bg-(--glass) border-(--glass-border)"
      : props.alerta
        ? "bg-destructive/40 border-destructive"
        : "bg-gold/40 border-gold";
  return (
    <div class="flex flex-col gap-2">
      <p class="m-0 type-caption text-muted-foreground">
        {SITIOS} lugares del programa · {props.tocados} por cambiar
      </p>
      <ol
        ref={el}
        aria-label={`De ${SITIOS} lugares, ${props.tocados} deben cambiar.`}
        class="m-0 mx-auto grid w-full max-w-xs list-none grid-cols-10 gap-1 p-0"
      >
        <For each={Array.from({ length: SITIOS }, (_, k) => k)}>
          {(k) => (
            <li
              class={[
                "aspect-square rounded border transition-colors duration-300",
                tono(k),
              ]}
            />
          )}
        </For>
      </ol>
    </div>
  );
}

const MAYOR = 500;

const NOMBRE_REP: Record<Rep, string> = {
  casilleros: "Casilleros",
  notas: "Notas",
};

function EscenaCambiar() {
  let raiz: HTMLDivElement | undefined;
  const guion = guionCambiar();
  const [rep, setRep] = createSignal<Rep>("casilleros");
  const [fuga, setFuga] = createSignal(false);
  const r = usarRecorrido<PasoCambiar>({
    raiz: () => raiz,
    inicial: () => guion,
    tiempo: 2400,
  });
  const abierto = () => r.i() === guion.length - 1;
  const repActual = () => (abierto() ? rep() : r.paso().rep);
  const directo = () => (abierto() ? fuga() : r.paso().directo);
  const costos = createMemo(() => costosDe(repActual()));
  const angosto = usarAngosto(() => raiz);
  const foto = parNuevo().foto();
  const tocados = () =>
    abierto()
      ? repActual() === "notas"
        ? sitiosATocar(sitiosDeUso(directo()))
        : 0
      : (r.paso().tocados ?? 0);
  const cambiadas = () =>
    abierto() ? (directo() ? 1 : 0) : r.espera() ? undefined : r.paso().lineas;
  const pantalla = () => [
    ...PANTALLA.map((l) =>
      directo() && l.includes("quitar")
        ? { texto: "    borrar(almacén.mensajes[0])", marca: true }
        : { texto: l, marca: false },
    ),
    ...(r.paso().nueva ? [{ texto: LINEA_NUEVA, marca: true }] : []),
  ];
  const lineas = () => [
    { texto: "agregar(x)  # al final" },
    { texto: "leer(i)  # la posición i" },
    { texto: "quitar_primero()  # el de la 0" },
    ...(r.paso().nueva
      ? [{ texto: "leer_ultimo()  # promesa nueva", activa: true }]
      : []),
  ];

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={abierto()}>
        <div class="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          <For each={["casilleros", "notas"] as const}>
            {(o) => (
              <button
                type="button"
                aria-pressed={rep() === o ? "true" : "false"}
                class={rep() === o ? PRINCIPAL : BOTON}
                onClick={() => setRep(o)}
              >
                {NOMBRE_REP[o]}
              </button>
            )}
          </For>
          <label class="flex min-h-11 items-center gap-2 type-caption">
            <input
              type="checkbox"
              checked={fuga()}
              onChange={(e) => setFuga(e.currentTarget.checked)}
            />
            Usar mensajes[0] directamente (el error)
          </label>
        </div>
      </Show>

      <div
        class={[
          "grid items-stretch gap-3",
          angosto() ? "grid-cols-1" : "grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
        ]}
      >
        <section
          aria-label="Fuera: la pantalla"
          class="escena-estacion flex flex-col gap-3 rounded-2xl p-3 sm:p-4"
        >
          <div class="flex items-baseline justify-between gap-2">
            <span class="font-semibold">Fuera: la pantalla</span>
            <span class="type-caption text-muted-foreground">
              {cambiadas() === undefined
                ? ""
                : `${cambiadas()} ${cambiadas() === 1 ? "línea cambia" : "líneas cambian"}`}
            </span>
          </div>
          <ol class="m-0 flex list-none flex-col gap-1 p-0 font-mono text-xs sm:text-sm">
            <For each={pantalla()}>
              {(l) => (
                <li
                  class={[
                    "rounded px-2 py-0.5 break-words",
                    { "bg-gold/25": l.marca },
                  ]}
                >
                  {l.texto}
                </li>
              )}
            </For>
          </ol>
          <Show when={r.paso().sitios}>
            <Sitios
              tocados={tocados()}
              alerta={directo() && repActual() === "notas"}
            />
          </Show>
        </section>
        <section
          aria-label="Dentro: el almacén"
          class="escena-estacion flex flex-col gap-3 rounded-2xl p-3 sm:p-4"
        >
          <div class="flex items-baseline justify-between gap-2">
            <span class="font-semibold">Dentro: el almacén</span>
            <span class="type-caption text-muted-foreground">
              {NOMBRE_REP[repActual()]}
            </span>
          </div>
          <Show
            when={repActual() === "casilleros"}
            fallback={<Mapa foto={foto} />}
          >
            <div class="flex flex-1 items-center">
              <Casillas foto={foto} />
            </div>
          </Show>
        </section>
      </div>

      <div class="flex flex-col gap-2">
        <span class="type-caption text-muted-foreground">
          Pasos de cada llamada, medidos con 500 mensajes
        </span>
        <ul class="m-0 flex list-none flex-col gap-2 p-0">
          <For each={costos()}>
            {(c) => (
              <li class="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_3rem] items-center gap-2">
                <span class="truncate font-mono text-sm">{c.pedido}</span>
                <div class="progreso-pista h-3 overflow-hidden rounded-full">
                  <div
                    class="progreso-hecho h-full rounded-full transition-[width] duration-500"
                    ref={styled(() => ({
                      width: `${Math.max(1.5, (c.pasos / MAYOR) * 100)}%`,
                    }))}
                  />
                </div>
                <span class="text-right font-mono font-semibold">
                  {c.pasos}
                </span>
              </li>
            )}
          </For>
        </ul>
      </div>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

function EscenaFicha() {
  let raiz: HTMLDivElement | undefined;
  const guion = guionFicha();
  const [rep, setRep] = createSignal<Rep>("casilleros");
  const r = usarRecorrido<PasoFicha>({
    raiz: () => raiz,
    inicial: () => guion,
    tiempo: 2400,
  });
  const abierto = () => r.i() === guion.length - 1;
  const filas = createMemo(() => fichaDe(abierto() ? rep() : r.paso().rep));
  const foco = (k: number) => !r.espera() && r.paso().fila === k && !abierto();
  const lineas = () => [
    { texto: "# para cada estructura de la ruta" },
    ...filas().map((f, k) => ({
      texto: `${k + 1}. ${f.pregunta}`,
      activa: foco(k),
    })),
  ];
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={r.paso().frase}>
        <p
          data-activa=""
          class="escena-estacion m-0 rounded-2xl px-4 py-2.5 font-mono font-semibold"
        >
          «{r.paso().frase}»
        </p>
      </Show>
      <ol class="m-0 flex list-none flex-col gap-2 p-0">
        <For each={filas()}>
          {(f, k) => (
            <li
              data-activa={foco(k()) ? "" : undefined}
              class="escena-estacion grid gap-1 rounded-2xl px-4 py-2.5 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:gap-4"
            >
              <div class="flex flex-col">
                <span class="font-semibold">
                  {k() + 1}. {f.pregunta}
                </span>
                <span class="type-caption text-muted-foreground">
                  {f.nombre}
                </span>
              </div>
              <span
                class={[
                  "type-body-sm transition-opacity duration-300",
                  { "opacity-0": !(k() < r.paso().hasta) },
                ]}
              >
                {f.respuesta}
              </span>
            </li>
          )}
        </For>
      </ol>
      <Show when={abierto()}>
        <div class="flex flex-wrap gap-2 border-t border-border pt-4">
          <button
            type="button"
            aria-pressed={rep() === "casilleros" ? "true" : "false"}
            class={rep() === "casilleros" ? PRINCIPAL : BOTON}
            onClick={() => setRep("casilleros")}
          >
            Array
          </button>
          <button
            type="button"
            aria-pressed={rep() === "notas" ? "true" : "false"}
            class={rep() === "notas" ? PRINCIPAL : BOTON}
            onClick={() => setRep("notas")}
          >
            Lista enlazada
          </button>
        </div>
      </Show>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

function escenaDe(c: Capitulo): Component {
  if (c === "conjunto") return EscenaConjunto;
  if (c === "cambiar") return EscenaCambiar;
  if (c === "ficha") return EscenaFicha;
  return () => <EscenaPar capitulo={c} />;
}

export default function EscenaInterfaz(props: { capitulo: Capitulo }) {
  return <Dynamic component={escenaDe(props.capitulo)} />;
}
