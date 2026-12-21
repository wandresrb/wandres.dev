/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import {
  BloqueNarrado,
  guionBorrar,
  guionError,
  guionExtremo,
  guionInsertar,
  guionSecuencia,
  guionSwap,
  type Accion,
  type FaseBloque,
  type Ficha,
  type FilaBitacora,
  type PasoBloque,
} from "@lib/study/escenas/arrays";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";

export type Capitulo =
  "insertar" | "error" | "borrar" | "swap" | "secuencia" | "extremo" | "libre";

const GUIONES: Record<
  Exclude<Capitulo, "libre" | "error">,
  () => PasoBloque[]
> = {
  insertar: guionInsertar,
  borrar: guionBorrar,
  swap: guionSwap,
  secuencia: guionSecuencia,
  extremo: guionExtremo,
};

const RETOS = [
  { id: "cero", texto: "Inserta sin mover ningún valor." },
  { id: "todos", texto: "Haz una inserción que mueva todos los valores." },
  { id: "swap", texto: "Borra en medio moviendo un solo valor." },
  { id: "lleno", texto: "Llena el array hasta que no quepa nada." },
  { id: "perder", texto: "Activa el error y pierde un valor." },
] as const;

type Linea = { texto: string; fases?: readonly FaseBloque[] };
type Codigo = "insertar" | "adelante" | "borrar" | "swap";

const cuerpoInsertar = (bucle: string): readonly Linea[] => [
  { texto: "función insertar(a, i, x):" },
  { texto: "    si a.longitud = a.capacidad:", fases: ["lleno"] },
  { texto: "        fallar", fases: ["lleno"] },
  { texto: bucle },
  { texto: "        a[j + 1] ← a[j]", fases: ["copia"] },
  { texto: "    a[i] ← x", fases: ["escribe"] },
  { texto: "    a.longitud ← a.longitud + 1", fases: ["escribe"] },
];

const CODIGO: Record<Codigo, readonly Linea[]> = {
  insertar: cuerpoInsertar("    para j desde a.longitud − 1 hasta i, bajando:"),
  adelante: cuerpoInsertar(
    "    para j desde i hasta a.longitud − 1, subiendo:  # el error",
  ),
  borrar: [
    { texto: "función borrar(a, i):" },
    { texto: "    para j desde i + 1 hasta a.longitud − 1, subiendo:" },
    { texto: "        a[j − 1] ← a[j]", fases: ["copia"] },
    { texto: "    a.longitud ← a.longitud − 1", fases: ["acorta"] },
  ],
  swap: [
    { texto: "función swap_remove(a, i):" },
    { texto: "    a[i] ← a[a.longitud − 1]", fases: ["copia"] },
    { texto: "    a.longitud ← a.longitud − 1", fases: ["acorta"] },
  ],
};

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

const ANCHO = 760;
const ANGOSTO = 340;
const Y_CELDA = 84;
const CELDA_ALTO = 64;
const FICHA_ALTO = 46;
const MARGEN = 5;
const Y_ESPERA = 4;

interface Geo {
  ancho: number;
  celda: number;
  x0: number;
}

const lugarFicha = (g: Geo, k: number) => ({
  x: g.x0 + k * g.celda + MARGEN,
  y: Y_CELDA + (CELDA_ALTO - FICHA_ALTO) / 2,
});

function Pieza(props: {
  ficha: () => Ficha | undefined;
  destino: () => { x: number; y: number } | undefined;
  w: () => number;
  quitada: () => boolean;
  llega: () => boolean;
}) {
  let el: SVGGElement | undefined;
  let vuelo: gsap.core.Timeline | undefined;
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el || !d) return;
      if (!antes || reducido()) {
        gsap.set(el, { x: d.x, y: d.y, opacity: 1 });
        return;
      }
      if (antes.x === d.x && antes.y === d.y) return;
      vuelo?.kill();
      vuelo = gsap
        .timeline()
        .to(el, { x: d.x, duration: 0.55, ease: "power2.inOut" }, 0)
        .to(
          el,
          {
            y: Math.min(antes.y, d.y) - 26,
            duration: 0.24,
            ease: "power2.out",
          },
          0,
        )
        .to(el, { y: d.y, duration: 0.31, ease: "power2.in" }, 0.24);
    },
  );
  onSettled(() => {
    return () => vuelo?.kill();
  });
  const viejo = () => props.ficha()?.viejo ?? false;
  return (
    <g ref={el}>
      <rect
        width={props.w()}
        height={FICHA_ALTO}
        rx="9"
        stroke-width="1.5"
        stroke-dasharray={viejo() ? "4 3" : undefined}
        class={[
          "transition-colors duration-200",
          props.quitada()
            ? "fill-destructive/15 stroke-destructive"
            : viejo()
              ? "fill-none stroke-border"
              : props.llega()
                ? "fill-gold/25 stroke-gold"
                : "fill-card stroke-border",
        ]}
      />
      <text
        x={props.w() / 2}
        y={FICHA_ALTO / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "font-mono text-[19px] font-semibold",
          viejo() ? "fill-muted-foreground" : "fill-foreground",
        ]}
      >
        {props.ficha()?.valor}
      </text>
    </g>
  );
}

function Caida(props: { valor: number; x: number; y: number; w: number }) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (!el) return;
    if (reducido()) return void gsap.set(el, { opacity: 0 });
    gsap.fromTo(
      el,
      { y: 0, opacity: 1 },
      { y: 58, opacity: 0, duration: 0.8, ease: "power2.in", delay: 0.25 },
    );
  });
  return (
    <g ref={el}>
      <text
        x={props.x + props.w / 2}
        y={props.y + FICHA_ALTO / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-destructive font-mono text-[19px] font-semibold"
      >
        {props.valor}
      </text>
    </g>
  );
}

function Bitacora(props: { filas: readonly FilaBitacora[] }) {
  const total = () => props.filas.reduce((s, f) => s + f.mueve, 0);
  return (
    <table class="w-full text-left font-mono text-sm">
      <caption class="sr-only">
        Las operaciones hechas, los valores que movió cada una y cómo quedó el
        array.
      </caption>
      <thead class="type-caption text-muted-foreground">
        <tr>
          <th scope="col" class="px-2 py-1 font-normal">
            operación
          </th>
          <th scope="col" class="px-2 py-1 font-normal">
            mueve
          </th>
          <th scope="col" class="px-2 py-1 font-normal">
            array
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.filas.slice(-5)}>
          {(f) => (
            <tr class="border-t border-border">
              <td class="px-2 py-1">{f.op}</td>
              <td class="px-2 py-1">{f.mueve}</td>
              <td class="px-2 py-1">{f.array}</td>
            </tr>
          )}
        </For>
      </tbody>
      <tfoot>
        <tr class="border-t border-border font-semibold">
          <th scope="row" class="px-2 py-1 text-left font-semibold">
            total de {props.filas.length}
          </th>
          <td class="px-2 py-1">{total()}</td>
          <td />
        </tr>
      </tfoot>
    </table>
  );
}

function Dato(props: {
  nombre: string;
  valor: string;
  activa?: boolean;
  error?: boolean;
}) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-3 py-2 sm:px-4"
    >
      <span class="truncate type-caption text-muted-foreground">
        {props.nombre}
      </span>
      <span
        class={[
          "truncate font-mono text-base font-semibold sm:text-lg",
          { "text-destructive": props.error },
        ]}
      >
        {props.valor}
      </span>
    </div>
  );
}

const nuevoLibre = () => new BloqueNarrado(8, [5, 8, 13, 21, 34, 55]);

export default function EscenaDesplazar(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  const elError = props.capitulo === "error";
  let modelo = nuevoLibre();

  const [adelante, setAdelante] = createSignal(elError);
  const [pos, setPos] = createSignal("2");
  const [valor, setValor] = createSignal("9");
  const [error, setError] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [angosto, setAngosto] = createSignal(false);

  const inicial = (): PasoBloque[] => {
    if (props.capitulo === "libre")
      return [
        modelo.inicio(
          "El array es tuyo: capacidad 8, longitud 6. Elige una posición y un valor.",
        ),
      ];
    if (props.capitulo === "error") return guionError(adelante());
    return GUIONES[props.capitulo]();
  };

  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoBloque>({
    raiz: () => raiz,
    inicial,
    libre,
    tiempo: 1100,
  });
  const paso = r.paso;
  const foto = () => paso().foto;
  const capacidad = () => foto().celdas.length;
  const geo = createMemo<Geo>(() => {
    const ancho = angosto() ? ANGOSTO : ANCHO;
    const celda = Math.min(angosto() ? 84 : 92, ancho / capacidad());
    return { ancho, celda, x0: (ancho - celda * capacidad()) / 2 };
  });
  const anchoFicha = () => geo().celda - MARGEN * 2;
  const tocando = () => {
    const p = r.espera();
    return Boolean(p && !p.opciones);
  };

  const ubicadas = createMemo(() => {
    const mapa = new Map<
      string,
      { ficha: Ficha; destino: { x: number; y: number } }
    >();
    foto().celdas.forEach((f, k) => {
      if (f) mapa.set(f.id, { ficha: f, destino: lugarFicha(geo(), k) });
    });
    const e = foto().esperando;
    if (e)
      mapa.set(e.id, {
        ficha: { id: e.id, valor: e.valor },
        destino: { x: lugarFicha(geo(), e.pos).x, y: Y_ESPERA },
      });
    return mapa;
  });
  const ids = createMemo(() => [...ubicadas().keys()]);

  const conFoco = (k: number) =>
    !r.espera() && paso().fase === "copia" && paso().hacia === k;
  const quitada = (k: number) =>
    !r.espera() && paso().quitado === k && paso().fase === "marca";

  const caida = createMemo(() => {
    const p = paso();
    if (
      !p.adelante ||
      p.fase !== "copia" ||
      p.pisado === undefined ||
      p.hacia === undefined ||
      !p.perdidos.includes(p.pisado)
    )
      return undefined;
    return { valor: p.pisado, ...lugarFicha(geo(), p.hacia), w: anchoFicha() };
  });

  const flecha = createMemo(() => {
    const p = paso();
    if (r.espera() || p.fase !== "copia") return undefined;
    if (p.desde === undefined || p.hacia === undefined) return undefined;
    const g = geo();
    const x = (k: number) => g.x0 + k * g.celda + g.celda / 2;
    const y = Y_CELDA - 4;
    const dist = Math.abs(p.hacia - p.desde);
    const alto = Math.min(40, 22 + dist * 6);
    const fin = x(p.hacia);
    return {
      d: `M${x(p.desde)} ${y} C${x(p.desde)} ${y - alto} ${fin} ${y - alto} ${fin} ${y}`,
      punta: `M${fin - 5} ${y - 6} L${fin} ${y} L${fin + 5} ${y - 6}`,
    };
  });

  const lograr = (id: string) => {
    if (!logrados().has(id)) setLogrados(new Set([...logrados(), id]));
  };

  const operar = (op: Accion["op"]) => {
    const i = Number(pos());
    const n = modelo.bloque.longitud;
    const x = Number(valor());
    const tope = op === "insertar" ? n : n - 1;
    if (tope < 0)
      return void setError("El array está vacío: no hay nada que borrar.");
    if (!Number.isInteger(i) || i < 0 || i > tope)
      return void setError(`Escribe una posición entre 0 y ${tope}.`);
    if (op === "insertar" && (!Number.isInteger(x) || x < 0 || x > 999))
      return void setError("Escribe un valor entero de hasta 3 cifras.");
    setError("");
    const a: Accion =
      op === "insertar" ? { op, i, x, adelante: adelante() } : { op, i };
    const nuevos = modelo.ejecutar(a);
    r.agregar(nuevos);
    const ultimo = nuevos.at(-1)!;
    if (ultimo.fase === "lleno") lograr("lleno");
    else if (op === "insertar" && ultimo.movidos === 0) lograr("cero");
    if (op === "insertar" && i === 0 && n > 0 && ultimo.fase !== "lleno")
      lograr("todos");
    if (op === "swap" && i < n - 1) lograr("swap");
    if (ultimo.perdidos.length) lograr("perder");
  };

  const reiniciar = (valorAdelante = adelante()) => {
    if (libre) modelo = nuevoLibre();
    if (elError) r.poner(guionError(valorAdelante));
    else r.poner(inicial());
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
    const borra = props.capitulo === "extremo" || props.capitulo === "borrar";
    const tipo: Codigo =
      p.op === "swap"
        ? "swap"
        : p.op === "borrar" || (p.fase === "inicio" && borra)
          ? "borrar"
          : p.adelante
            ? "adelante"
            : "insertar";
    return CODIGO[tipo].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(p.fase) ?? false),
    }));
  };

  const descripcion = () =>
    `Array de capacidad ${capacidad()} y longitud ${foto().longitud}: ${foto()
      .celdas.map((f, k) =>
        f && !f.viejo && k < foto().longitud ? String(f.valor) : "libre",
      )
      .join(", ")}.`;

  const conBitacora = () =>
    (props.capitulo === "secuencia" || props.capitulo === "extremo" || libre) &&
    paso().bitacora.length > 0;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:auto-cols-fr sm:grid-flow-col sm:gap-2">
        <Dato
          nombre="copia"
          valor={
            paso().desde === undefined
              ? "·"
              : `a[${paso().hacia}] ← a[${paso().desde}]`
          }
          activa={paso().fase === "copia"}
        />
        <Dato
          nombre="valores movidos"
          valor={String(paso().movidos)}
          activa={paso().fase === "copia"}
        />
        <Dato
          nombre="longitud"
          valor={String(foto().longitud)}
          activa={paso().fase === "escribe" || paso().fase === "acorta"}
        />
        <Show
          when={paso().adelante}
          fallback={<Dato nombre="capacidad" valor={String(capacidad())} />}
        >
          <Dato
            nombre="perdidos"
            valor={paso().perdidos.join(", ") || "ninguno"}
            activa={paso().perdidos.length > 0}
            error={paso().perdidos.length > 0}
          />
        </Show>
      </div>

      <div class="flex flex-1 flex-col justify-center">
        <svg
          role="group"
          aria-label={descripcion()}
          viewBox={`0 0 ${geo().ancho} ${Y_CELDA + CELDA_ALTO + 66}`}
          class="h-auto w-full text-foreground"
        >
          <For each={foto().celdas.map((_, k) => k)}>
            {(k) => {
              const x = () => geo().x0 + k * geo().celda;
              const elegir = () => {
                if (tocando()) r.responder(k);
              };
              const enUso = () => k < foto().longitud;
              return (
                <g
                  role={tocando() ? "button" : undefined}
                  tabindex={tocando() ? 0 : undefined}
                  aria-label={
                    tocando()
                      ? `Posición ${k}${foto().celdas[k] ? `, con ${foto().celdas[k]!.valor}` : ", libre"}`
                      : undefined
                  }
                  onClick={elegir}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      elegir();
                    }
                  }}
                  class={tocando() ? "cursor-pointer focus-ring" : undefined}
                >
                  <rect
                    x={x() + 2}
                    y={Y_CELDA}
                    width={geo().celda - 4}
                    height={CELDA_ALTO}
                    rx="10"
                    stroke-width="1.5"
                    stroke-dasharray={enUso() ? undefined : "4 4"}
                    data-foco={conFoco(k) ? "" : undefined}
                    data-elegible={tocando() ? "" : undefined}
                    class={[
                      "escena-cubeta transition-colors duration-200",
                      { "fill-none stroke-border": !enUso() },
                    ]}
                  />
                  <text
                    x={x() + geo().celda / 2}
                    y={Y_CELDA + CELDA_ALTO + 18}
                    text-anchor="middle"
                    class="fill-muted-foreground font-mono text-[13px]"
                  >
                    {k}
                  </text>
                </g>
              );
            }}
          </For>

          <g class="text-foreground">
            <path
              d={`M${geo().x0 + 3} ${Y_CELDA + CELDA_ALTO + 27} v4 h${Math.max(0, foto().longitud * geo().celda - 6)} v-4`}
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              opacity={foto().longitud ? 1 : 0}
            />
            <text
              x={geo().x0 + 3}
              y={Y_CELDA + CELDA_ALTO + 48}
              class="fill-current text-[13px]"
            >
              longitud n = {foto().longitud}
            </text>
            <text
              x={geo().x0 + capacidad() * geo().celda - 3}
              y={Y_CELDA + CELDA_ALTO + 48}
              text-anchor="end"
              class="fill-muted-foreground text-[13px]"
            >
              capacidad {capacidad()}
            </text>
          </g>

          <For each={ids()}>
            {(id) => (
              <Pieza
                ficha={() => ubicadas().get(id)?.ficha}
                destino={() => ubicadas().get(id)?.destino}
                w={anchoFicha}
                quitada={() => {
                  const k = foto().celdas.findIndex((f) => f?.id === id);
                  return k >= 0 && quitada(k);
                }}
                llega={() => {
                  const k = foto().celdas.findIndex((f) => f?.id === id);
                  return (
                    (k >= 0 && conFoco(k)) ||
                    (paso().fase === "escribe" && k === paso().i)
                  );
                }}
              />
            )}
          </For>

          <Show when={flecha()}>
            {(f) => (
              <g class="text-gold">
                <path
                  d={f().d}
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
                <path
                  d={f().punta}
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </g>
            )}
          </Show>
          <Show when={caida()} keyed>
            {(c) => <Caida valor={c.valor} x={c.x} y={c.y} w={c.w} />}
          </Show>
        </svg>
      </div>

      <p class="m-0 type-caption text-muted-foreground">
        Una celda punteada no cuenta: está libre, o guarda una copia vieja que
        ya no vale.
      </p>

      <Show when={elError}>
        <label class="flex min-h-11 items-center gap-2 border-t border-border pt-3 type-caption">
          <input
            type="checkbox"
            checked={adelante()}
            onChange={(e) => {
              setAdelante(e.currentTarget.checked);
              reiniciar(e.currentTarget.checked);
            }}
          />
          Copiar hacia adelante (el error)
        </label>
      </Show>

      <Show when={conBitacora()}>
        <Bitacora filas={paso().bitacora} />
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              operar("insertar");
            }}
          >
            <label class="flex w-24 flex-col gap-1 type-caption">
              Posición
              <input
                class={CAMPO}
                value={pos()}
                onInput={(e) => setPos(e.currentTarget.value)}
                inputmode="numeric"
                maxlength={2}
                autocomplete="off"
              />
            </label>
            <label class="flex w-24 flex-col gap-1 type-caption">
              Valor
              <input
                class={CAMPO}
                value={valor()}
                onInput={(e) => setValor(e.currentTarget.value)}
                inputmode="numeric"
                maxlength={3}
                autocomplete="off"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              Insertar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar("borrar")}
            >
              Borrar
            </button>
            <button type="button" class={BOTON} onClick={() => operar("swap")}>
              swap_remove
            </button>
          </form>
          <Show when={error()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {error()}
            </p>
          </Show>
          <label class="flex min-h-11 items-center gap-2 type-caption">
            <input
              type="checkbox"
              checked={adelante()}
              onChange={(e) => setAdelante(e.currentTarget.checked)}
            />
            Copiar hacia adelante (el error)
          </label>
          <Retos retos={RETOS} logrados={logrados()} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={() => reiniciar()} />
      </Lateral>
    </div>
  );
}
