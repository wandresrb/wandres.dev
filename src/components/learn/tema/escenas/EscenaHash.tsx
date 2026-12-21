/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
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
} from "solid-js";
import {
  TablaHash,
  guion,
  leerClave,
  type Clave,
  type Fase,
  type Entrada,
  type Foto,
  type Opciones,
  type Operacion,
  type Paso,
} from "@lib/study/escenas/tabla-hash";
import {
  BOTON,
  DISCRETO,
  Lateral,
  PRINCIPAL,
  reducido,
  usarControl,
} from "./comun";

export type Capitulo = "hash" | "colisiones" | "carga" | "libre";

const poner = (claves: readonly Clave[]): Operacion[] =>
  claves.map((clave) => ({ op: "poner", clave }));

const GUIONES: Record<
  Exclude<Capitulo, "libre">,
  { opciones: Opciones; operaciones: Operacion[]; apertura: string }
> = {
  hash: {
    opciones: { m: 7, umbral: 10, predecirCubeta: [10, 4] },
    operaciones: poner(["sol", 23, 10, 4]),
    apertura:
      "Siete cubetas vacías. Sigue el viaje de cada clave hasta su posición.",
  },
  colisiones: {
    opciones: { m: 7, umbral: 10, predecirCubeta: [9, 16] },
    operaciones: [
      ...poner([23, 9, 10, 16]),
      { op: "buscar", clave: 16 },
      { op: "buscar", clave: 30 },
    ],
    apertura:
      "Siete cubetas para muchas claves posibles: tarde o temprano dos caen juntas.",
  },
  carga: {
    opciones: {
      m: 4,
      umbral: 0.75,
      verCarga: true,
      predecirCrecimiento: [2, 14],
    },
    operaciones: [...poner([5, 9, 2, 14, 7]), { op: "buscar", clave: 5 }],
    apertura:
      "Cuatro cubetas y un límite de 75 % de carga. Mira qué pasa cuando se llena.",
  },
};

const RETOS = [
  { id: "colision", texto: "Haz que dos claves caigan en la misma cubeta." },
  { id: "cadena", texto: "Consigue una cadena de tres claves." },
  { id: "crecer", texto: "Haz crecer la tabla." },
  {
    id: "perder",
    texto:
      "Activa el error, haz crecer la tabla y encuentra una clave perdida.",
  },
] as const;

const CODIGO: Record<
  "poner" | "buscar" | "borrar" | "crecer",
  { texto: string; fases?: readonly Fase[] }[]
> = {
  poner: [
    { texto: "función poner(t, clave):" },
    { texto: "    si (t.n + 1) / t.m > umbral:", fases: ["umbral"] },
    { texto: "        crecer(t)" },
    { texto: "    h ← hash(clave)", fases: ["hash"] },
    { texto: "    c ← h mod t.m", fases: ["modulo"] },
    { texto: "    para cada par en t.cubetas[c]:" },
    { texto: "        si par.clave = clave:", fases: ["compara"] },
    { texto: "            reemplazar y devolver", fases: ["reemplaza"] },
    { texto: "    agregar clave a t.cubetas[c]", fases: ["coloca"] },
  ],
  buscar: [
    { texto: "función buscar(t, clave):" },
    { texto: "    h ← hash(clave)", fases: ["hash"] },
    { texto: "    c ← h mod t.m", fases: ["modulo"] },
    { texto: "    para cada par en t.cubetas[c]:" },
    { texto: "        si par.clave = clave:", fases: ["compara"] },
    { texto: "            devolver par.valor", fases: ["encuentra"] },
    { texto: "    devolver nada", fases: ["no-esta"] },
  ],
  borrar: [
    { texto: "función borrar(t, clave):" },
    { texto: "    c ← hash(clave) mod t.m", fases: ["hash", "modulo"] },
    { texto: "    para cada par en t.cubetas[c]:" },
    { texto: "        si par.clave = clave:", fases: ["compara"] },
    { texto: "            quitar par y devolver", fases: ["borra"] },
    { texto: "    devolver nada", fases: ["no-esta"] },
  ],
  crecer: [
    { texto: "función crecer(t):" },
    { texto: "    viejas ← t.cubetas" },
    { texto: "    t.m ← t.m × 2", fases: ["crece"] },
    { texto: "    t.cubetas ← t.m cubetas vacías", fases: ["crece"] },
    { texto: "    para cada par en viejas:" },
    { texto: "        c ← hash(par.clave) mod t.m", fases: ["recoloca"] },
    { texto: "        agregar par a t.cubetas[c]", fases: ["recoloca"] },
  ],
};

const CAMPO =
  "min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 text-foreground focus-ring";

const FICHA_ALTO = 38;
const ANCHO = 760;
const ANGOSTO = 340;
const TIEMPO = 1400;

interface Geometria {
  ancho: number;
  alto: number;
  celda: number;
  cubeta: (i: number) => { x: number; y: number; w: number; h: number };
  ficha: (i: number, k: number) => { x: number; y: number; w: number };
}

function geometria(foto: Foto, angosto: boolean): Geometria {
  const mayor = Math.max(3, ...foto.cubetas.map((c) => c.length));
  if (angosto) {
    const fila = 38;
    return {
      ancho: ANGOSTO,
      alto: foto.m * fila + 6,
      celda: fila,
      cubeta: (i) => ({ x: 0, y: i * fila + 2, w: ANGOSTO, h: fila - 4 }),
      ficha: (i, k) => ({ x: 42 + k * 58, y: i * fila + 4, w: 52 }),
    };
  }
  const celda = Math.min(92, (ANCHO - 8) / foto.m);
  const x0 = (ANCHO - celda * foto.m) / 2;
  const w = Math.min(84, celda - 8);
  return {
    ancho: ANCHO,
    alto: Math.max(360, 92 + mayor * (FICHA_ALTO + 8)),
    celda,
    cubeta: (i) => ({ x: x0 + i * celda + 3, y: 4, w: celda - 6, h: 68 }),
    ficha: (i, k) => ({
      x: x0 + i * celda + (celda - w) / 2,
      y: 86 + k * (FICHA_ALTO + 8),
      w,
    }),
  };
}

function Ficha(props: {
  entrada: () => Entrada | undefined;
  destino: () => { x: number; y: number; w: number } | undefined;
  tono: () => "normal" | "compara" | "nueva" | "pendiente";
}) {
  let el: SVGGElement | undefined;
  let vuelo: gsap.core.Timeline | undefined;
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el || !d) return;
      if (!antes) {
        gsap.set(el, { x: d.x, y: d.y });
        if (!reducido())
          gsap.fromTo(
            el,
            { y: d.y - 34, opacity: 0 },
            { y: d.y, opacity: 1, duration: 0.45, ease: "power3.out" },
          );
      } else if (reducido()) gsap.set(el, { x: d.x, y: d.y, opacity: 1 });
      else {
        vuelo?.kill();
        vuelo = gsap
          .timeline()
          .to(
            el,
            { x: d.x, opacity: 1, duration: 0.6, ease: "power2.inOut" },
            0,
          )
          .to(
            el,
            {
              y: Math.min(antes.y, d.y) - 22,
              duration: 0.26,
              ease: "power2.out",
            },
            0,
          )
          .to(el, { y: d.y, duration: 0.34, ease: "power2.in" }, 0.26)
          .fromTo(
            el,
            { scale: 1.1 },
            {
              scale: 1,
              duration: 0.24,
              ease: "back.out(2)",
              transformOrigin: "50% 50%",
            },
            0.6,
          );
      }
    },
  );
  const estilo = () =>
    ({
      normal: "fill-card stroke-border",
      compara: "fill-gold/30 stroke-gold",
      nueva: "fill-gold/20 stroke-gold",
      pendiente: "fill-destructive/15 stroke-destructive",
    })[props.tono()];
  return (
    <g ref={el}>
      <rect
        width={props.destino()?.w ?? 52}
        height={FICHA_ALTO}
        rx="8"
        stroke-width="1.5"
        stroke-dasharray={props.tono() === "pendiente" ? "4 3" : undefined}
        class={["transition-colors duration-200", estilo()]}
      />
      <text
        x={(props.destino()?.w ?? 52) / 2}
        y={FICHA_ALTO / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[16px] font-semibold"
      >
        {String(props.entrada()?.clave ?? "")}
      </text>
    </g>
  );
}

function Estacion(props: {
  nombre: string;
  valor: string | undefined;
  activa: boolean;
}) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-1 flex-col gap-1 rounded-2xl px-4 py-2.5"
    >
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <span class="truncate font-mono text-base font-semibold sm:text-lg">
        {props.valor ?? "·"}
      </span>
    </div>
  );
}

export default function EscenaHash(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  const nuevaTabla = (o: Opciones) => new TablaHash(o);
  const inicial = () => {
    if (props.capitulo === "libre") {
      const tabla = nuevaTabla({ m: 7, umbral: 0.75, verCarga: true });
      return {
        tabla,
        pasos: [
          tabla.inicio("La tabla es tuya. Escribe un número o una palabra."),
        ],
      };
    }
    const g = GUIONES[props.capitulo];
    return guion(g.opciones, g.operaciones, g.apertura);
  };

  let tabla = inicial().tabla;
  const [pasos, setPasos] = createSignal<Paso[]>(inicial().pasos);
  const [i, setI] = createSignal(0);
  const [resueltos, setResueltos] = createSignal<ReadonlySet<number>>(
    new Set(),
  );
  const [aviso, setAviso] = createSignal("");
  const [corriendo, setCorriendo] = createSignal(false);
  const [angosto, setAngosto] = createSignal(false);
  const [entrada, setEntrada] = createSignal("");
  const [error, setError] = createSignal("");
  const [m, setM] = createSignal(7);
  const [conError, setConError] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  let raiz: HTMLDivElement | undefined;
  let reloj: ReturnType<typeof setTimeout> | undefined;

  const paso = createMemo(() => pasos()[i()]!);
  const espera = createMemo(() =>
    paso().predice && !resueltos().has(i()) ? paso().predice : undefined,
  );
  const visible = createMemo(() => {
    const p = paso();
    return espera() ? { ...p, cubeta: undefined } : p;
  });
  const geo = createMemo(() => geometria(paso().foto, angosto()));
  const ubicadas = createMemo(() => {
    const mapa = new Map<
      string,
      {
        entrada: Entrada;
        destino: ReturnType<Geometria["ficha"]>;
      }
    >();
    paso().foto.cubetas.forEach((c, b) =>
      c.forEach((e, k) =>
        mapa.set(String(e.clave), {
          entrada: e,
          destino: geo().ficha(b, k),
        }),
      ),
    );
    return mapa;
  });
  const ids = createMemo(() => [...ubicadas().keys()]);
  const n = createMemo(() => paso().foto.cubetas.flat().length);
  const carga = createMemo(() => n() / paso().foto.m);

  const parar = () => {
    clearTimeout(reloj);
    setCorriendo(false);
  };
  const avanzar = () => {
    if (espera() || i() >= pasos().length - 1) return false;
    setI(i() + 1);
    setAviso("");
    return true;
  };
  const programar = () => {
    clearTimeout(reloj);
    if (!corriendo()) return;
    reloj = setTimeout(() => {
      if (avanzar()) programar();
      else setCorriendo(false);
    }, TIEMPO);
  };
  const alternar = () => {
    if (corriendo()) return parar();
    if (i() >= pasos().length - 1) setI(0);
    setCorriendo(true);
    flush();
    programar();
  };
  const reiniciar = () => {
    parar();
    const nuevo = inicial();
    tabla = nuevo.tabla;
    setPasos(nuevo.pasos);
    setI(0);
    setResueltos(new Set<number>());
    setAviso("");
  };
  const resolver = () => {
    setResueltos(new Set([...resueltos(), i()]));
    setAviso("");
    if (corriendo()) programar();
  };
  const elegirCubeta = (b: number) => {
    const p = espera();
    if (p?.tipo !== "cubeta") return;
    if (b === p.respuesta) resolver();
    else setAviso(`La cubeta ${b} no. ${p.pista}`);
  };
  const elegirCrece = (si: boolean) => {
    const p = espera();
    if (p?.tipo !== "crece") return;
    if (si === p.respuesta) resolver();
    else setAviso(p.pista);
  };

  const lograr = (id: string) => {
    setLogrados((s) => (s.has(id) ? s : new Set([...s, id])));
  };
  const revisarRetos = (nuevos: Paso[]) => {
    const f = nuevos.at(-1)!.foto;
    const mayor = Math.max(...f.cubetas.map((c) => c.length));
    if (mayor >= 2) lograr("colision");
    if (mayor >= 3) lograr("cadena");
    if (nuevos.some((p) => p.fase === "crece")) lograr("crecer");
    if (nuevos.some((p) => p.perdida)) lograr("perder");
  };
  const operar = (op: Operacion["op"]) => {
    const clave = leerClave(entrada());
    if (clave === undefined) {
      setError(
        "Escribe un entero o una palabra de hasta 8 letras, sin tildes.",
      );
      return;
    }
    setError("");
    const desde = pasos().length;
    const nuevos = tabla.ejecutar({ op, clave });
    setPasos([...pasos(), ...nuevos]);
    revisarRetos(nuevos);
    setI(desde);
    setEntrada("");
    setCorriendo(true);
    flush();
    programar();
  };
  const reiniciarLibre = (cubetas = m()) => {
    parar();
    tabla = nuevaTabla({
      m: cubetas,
      umbral: 0.75,
      verCarga: true,
      sinRecolocar: conError(),
    });
    setPasos([tabla.inicio("Tabla vacía. Escribe una clave.")]);
    setI(0);
    setResueltos(new Set<number>());
  };

  onSettled(() => {
    if (!raiz) return;
    const medir = () => {
      setAngosto(raiz!.clientWidth < 620);
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(raiz);
    return () => observador.disconnect();
  });
  onCleanup(() => clearTimeout(reloj));

  const teclas = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      parar();
      avanzar();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      parar();
      setI(Math.max(0, i() - 1));
    }
  };

  const bloque = createMemo(() => {
    const p = paso();
    if (p.fase === "crece" || p.fase === "recoloca") return CODIGO.crecer;
    return CODIGO[p.op ?? "poner"];
  });
  const lineaActiva = (fases: readonly Fase[] | undefined) =>
    !espera() && (fases?.includes(paso().fase) ?? false);

  const lineasDeCodigo = () =>
    bloque().map((l) => ({ texto: l.texto, activa: lineaActiva(l.fases) }));

  usarControl(() => raiz, {
    siguiente: () => {
      parar();
      return avanzar();
    },
    anterior: () => {
      parar();
      if (libre || i() === 0) return false;
      setI(i() - 1);
      return true;
    },
    alternar,
    pausar: parar,
    estado: () => ({
      i: i(),
      total: pasos().length,
      sonando: corriendo(),
      bloqueada: Boolean(espera()),
    }),
  });

  const conFoco = (b: number) => visible().cubeta === b;
  const tono = (id: string) => {
    const p = paso();
    if (ubicadas().get(id)?.entrada.pendiente) return "pendiente" as const;
    if (String(p.comparando) === id) return "compara" as const;
    if (String(p.nueva) === id) return "nueva" as const;
    return "normal" as const;
  };
  const clave = () => {
    const p = visible();
    return p.clave ?? p.nueva;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex items-stretch gap-1.5 sm:gap-2">
        <Estacion
          nombre="clave"
          valor={clave() === undefined ? undefined : String(clave())}
          activa={visible().fase === "hash"}
        />
        <span aria-hidden="true" class="self-center text-muted-foreground">
          →
        </span>
        <Estacion
          nombre="hash"
          valor={visible().hash?.toLocaleString("es")}
          activa={visible().fase === "hash"}
        />
        <span aria-hidden="true" class="self-center text-muted-foreground">
          →
        </span>
        <Estacion
          nombre={`mod ${paso().foto.m}`}
          valor={visible().cubeta?.toString()}
          activa={visible().cubeta !== undefined}
        />
      </div>

      <Show when={visible().filas?.length && !angosto()}>
        <ol class="flex flex-wrap gap-1.5 font-mono text-xs text-muted-foreground">
          <For each={visible().filas}>
            {(f) => (
              <li class="escena-estacion rounded-lg px-2 py-1">
                <span class="font-semibold text-foreground">{f.letra}</span>{" "}
                {f.cuenta} = {f.h.toLocaleString("es")}
              </li>
            )}
          </For>
        </ol>
      </Show>

      <svg
        role="group"
        aria-label={`Tabla de ${paso().foto.m} cubetas con ${n()} claves`}
        viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
        class="h-auto w-full text-foreground"
      >
        <For each={Array.from({ length: paso().foto.m }, (_, b) => b)}>
          {(b) => {
            const caja = () => geo().cubeta(b);
            const clicable = () => espera()?.tipo === "cubeta";
            const elegir = () => elegirCubeta(b);
            return (
              <g
                role={clicable() ? "button" : undefined}
                tabindex={clicable() ? 0 : undefined}
                aria-label={clicable() ? `Cubeta ${b}` : undefined}
                onClick={elegir}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    elegir();
                  }
                }}
                class={clicable() ? "cursor-pointer focus-ring" : undefined}
              >
                <rect
                  x={caja().x}
                  y={caja().y}
                  width={caja().w}
                  height={caja().h}
                  rx="10"
                  stroke-width="1.5"
                  data-foco={conFoco(b) ? "" : undefined}
                  data-elegible={clicable() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={angosto() ? 18 : caja().x + caja().w / 2}
                  y={caja().y + caja().h / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-lg font-semibold"
                >
                  {b}
                </text>
              </g>
            );
          }}
        </For>
        <For each={ids()}>
          {(id) => (
            <Ficha
              entrada={() => ubicadas().get(id)?.entrada}
              destino={() => ubicadas().get(id)?.destino}
              tono={() => tono(id)}
            />
          )}
        </For>
      </svg>

      <div class="flex items-center gap-3 type-caption text-muted-foreground">
        <span class="shrink-0">
          {n()} claves · {paso().foto.m} cubetas
        </span>
        <div
          role="img"
          aria-label={`Carga: ${(carga() * 100).toFixed(0)} %`}
          class="progreso-pista relative h-2 flex-1 overflow-hidden rounded-full"
        >
          <div
            class={[
              "h-full rounded-full transition-[width] duration-300",
              carga() > 0.75 ? "bg-destructive" : "progreso-hecho",
            ]}
            ref={styled(() => ({ width: `${Math.min(100, carga() * 100)}%` }))}
          />
          <div class="absolute inset-y-0 left-3/4 w-px bg-foreground/60" />
        </div>
        <span class="shrink-0 font-mono">α = {carga().toFixed(2)}</span>
        <Show when={paso().comparaciones !== undefined}>
          <span class="shrink-0 max-sm:hidden">
            {paso().comparaciones} comp.
          </span>
        </Show>
      </div>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              operar("poner");
            }}
          >
            <label class="flex min-w-32 flex-1 flex-col gap-1 type-caption">
              Clave
              <input
                class={[CAMPO, "font-mono"]}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                maxlength={9}
                autocomplete="off"
                placeholder="23 o gato"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              Insertar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar("buscar")}
            >
              Buscar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar("borrar")}
            >
              Borrar
            </button>
          </form>
          <Show when={error()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {error()}
            </p>
          </Show>
          <div class="flex flex-wrap items-center gap-4 type-caption">
            <label class="flex items-center gap-2">
              Cubetas
              <select
                class={CAMPO}
                value={m()}
                onChange={(e) => {
                  const v = Number(e.currentTarget.value);
                  setM(v);
                  reiniciarLibre(v);
                }}
              >
                <For each={[4, 5, 7, 11]}>
                  {(v) => <option value={v}>{v}</option>}
                </For>
              </select>
            </label>
            <label class="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={conError()}
                onChange={(e) => {
                  setConError(e.currentTarget.checked);
                  flush();
                  reiniciarLibre();
                }}
              />
              Crecer sin recolocar (el error)
            </label>
          </div>
          <ul class="m-0 flex list-none flex-col gap-1.5 p-0 type-body-sm">
            <For each={RETOS}>
              {(r) => (
                <li class="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    class={
                      logrados().has(r.id)
                        ? "text-gold-text"
                        : "text-muted-foreground"
                    }
                  >
                    {logrados().has(r.id) ? "✓" : "○"}
                  </span>
                  <span>
                    {r.texto}
                    <span class="sr-only">
                      {logrados().has(r.id) ? " Logrado." : " Pendiente."}
                    </span>
                  </span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>
      <Lateral ancla={() => raiz} codigo={lineasDeCodigo}>
        <div aria-live="polite" class="min-h-16 type-body">
          <Show
            when={espera()}
            fallback={<p class="m-0">{paso().texto}</p>}
            keyed
          >
            {(p) => (
              <div class="flex flex-col gap-2">
                <p class="m-0 font-semibold">
                  {p.tipo === "cubeta"
                    ? `Antes de verlo: ¿a qué cubeta va ${String(paso().clave)}? Tócala.`
                    : `Antes de verlo: ¿esta clave hace crecer la tabla?`}
                </p>
                <Show when={aviso()}>
                  <p class="m-0 text-muted-foreground">{aviso()}</p>
                </Show>
                <Show when={p.tipo === "crece"}>
                  <div class="flex gap-2">
                    <button
                      type="button"
                      class={BOTON}
                      onClick={() => elegirCrece(true)}
                    >
                      Sí, crece
                    </button>
                    <button
                      type="button"
                      class={BOTON}
                      onClick={() => elegirCrece(false)}
                    >
                      No, cabe
                    </button>
                  </div>
                </Show>
              </div>
            )}
          </Show>
        </div>

        <button
          type="button"
          class={[DISCRETO, "self-start"]}
          onClick={() => (libre ? reiniciarLibre() : reiniciar())}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}
