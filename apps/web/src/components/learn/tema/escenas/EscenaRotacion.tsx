/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import {
  For,
  Index,
  Show,
  batch,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
  onMount,
} from "solid-js";
import {
  CODIGO,
  leerClave,
  minimoDeNodos,
  signo,
  type Avl,
  type Errores,
  type FotoAvl,
  type Id,
  type Lado,
  type Paso,
} from "@lib/study/escenas/avl";
import {
  arbolLibre,
  guionDe,
  type Capitulo as CapituloGuion,
} from "@lib/study/escenas/avl-guiones";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import {
  CHIP_ALTO,
  Estacion,
  Ficha,
  NodoVista,
  Viajero,
  altoTriangulo,
  type Punto,
} from "./piezas-rotacion";

export type Capitulo = CapituloGuion | "libre";

const ANCHO = 760;
const ANGOSTO = 340;
const MUEVE = 0.6;
const LENTO = 1.8;
const MAX_CLAVES = 9;

interface Geo {
  ancho: number;
  alto: number;
  paso: number;
  R: number;
  dy: number;
  rectaY: number;
  techo: number;
  slot: (clave: number) => number;
  destinos: ReadonlyMap<Id, Punto>;
}

function geometria(
  foto: FotoAvl,
  fotos: readonly FotoAvl[],
  universo: readonly number[],
  angosto: boolean,
  conRecta: boolean,
): Geo {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const margen = angosto ? 46 : 54;
  const n = universo.length;
  const paso = Math.min(
    angosto ? 74 : 124,
    (ancho - 2 * margen) / Math.max(1, n - 1),
  );
  const x0 = (ancho - paso * Math.max(0, n - 1)) / 2;
  const slot = (c: number) => x0 + universo.indexOf(c) * paso;
  const R = Math.max(7, Math.min(angosto ? 18 : 22, paso * 0.42));
  const hondo = Math.max(
    2,
    ...fotos.flatMap((f) => f.nodos.map((m) => m.prof)),
  );
  const dy = Math.min(angosto ? 62 : 72, Math.max(34, 320 / hondo));
  const techo = R + 46;
  const fondo = Math.max(
    R,
    ...fotos.flatMap((f) =>
      f.nodos.map((m) => m.prof * dy + (m.sub ? altoTriangulo(m.alt) : R)),
    ),
  );
  const rectaY = techo + fondo + (conRecta ? 44 : 0);
  const destinos = new Map<Id, Punto>();
  for (const m of foto.nodos)
    destinos.set(m.id, { x: slot(m.clave), y: techo + m.prof * dy });
  return {
    ancho,
    alto: conRecta ? rectaY + 26 : rectaY + 10,
    paso,
    R,
    dy,
    rectaY,
    techo,
    slot,
    destinos,
  };
}

const RAIZ = "raiz";

const ERRORES = [
  { clave: "sinAlturas", texto: "Rotar sin actualizar las alturas" },
  {
    clave: "nodoEquivocado",
    texto: "En el caso de dentro, rotar solo el nodo de arriba",
  },
  { clave: "sinEnlazar", texto: "Olvidar enlazar el nodo que sube a su padre" },
] as const;

const RETOS = [
  { id: "simple", texto: "Provoca una rotación simple." },
  { id: "doble", texto: "Provoca una rotación doble." },
  { id: "siete", texto: "Llega a 7 claves con altura 2." },
  {
    id: "mano",
    texto:
      "Apaga el balance, rompe la regla y arréglala tú con rotaciones a mano.",
  },
  { id: "miente", texto: "Con el primer error, haz que una altura mienta." },
  {
    id: "zigzag",
    texto: "Con el segundo error, deja un nodo en +2 o −2 tras rotar.",
  },
] as const;

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export default function EscenaRotacion(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  const propio = libre || props.capitulo === "minimo";
  const [errores, setErrores] = createSignal<Errores>({});
  const [equilibra, setEquilibra] = createSignal(true);
  let avl: Avl;
  const armar = (): readonly Paso[] => {
    const g =
      props.capitulo === "libre"
        ? arbolLibre(errores(), equilibra())
        : guionDe(props.capitulo, errores());
    avl = g.avl;
    return g.pasos;
  };

  let raiz: HTMLDivElement | undefined;
  const [angosto, setAngosto] = createSignal(false);
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const r = usarRecorrido<Paso>({
    raiz: () => raiz,
    inicial: armar,
    libre,
    tiempo: libre ? 1300 : 1900,
  });

  const vista = () =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso();
  const foto = createMemo(() => vista().foto);

  const conRecta = () => !r.pasos().every((p) => p.sinRecta);
  const fotos = () => r.pasos().map((p) => p.foto);
  const universo = createMemo(() => {
    const c = new Set<number>();
    for (const f of propio ? [foto()] : fotos())
      for (const n of f.nodos) c.add(n.clave);
    return [...c].sort((a, b) => a - b);
  });
  const geo = createMemo(() =>
    geometria(foto(), fotos(), universo(), angosto(), conRecta()),
  );

  const ids = createMemo(() => [
    ...new Set(r.pasos().flatMap((p) => p.foto.nodos.map((n) => n.id))),
  ]);
  const nodoDe = (id: Id) => foto().nodos.find((n) => n.id === id);
  const llaves = createMemo(() => [
    RAIZ,
    ...ids().flatMap((id) => [`${id}:izq`, `${id}:der`]),
  ]);
  const hijoDe = (llave: string) => {
    if (llave === RAIZ) return foto().raiz;
    const [id, lado] = llave.split(":") as [string, Lado];
    return nodoDe(Number(id))?.[lado] ?? null;
  };
  const padreId = (llave: string) => Number(llave.split(":")[0]);
  const conPuntero = () => Boolean(vista().puntero);
  const origenRaiz = (g: Geo) => ({ x: g.ancho / 2, y: 22 });

  const pos = new Map<Id, Punto>();
  const puntas = new Map<string, Punto>();
  const grupos = new Map<Id, SVGGElement>();
  const aristas = new Map<string, SVGLineElement>();
  const plomadas = new Map<Id, SVGLineElement>();
  let linea: gsap.core.Timeline | undefined;
  let presentes = new Set<Id>();

  const pintar = () => {
    const g = geo();
    for (const [id, p] of pos) {
      grupos.get(id)?.setAttribute("transform", `translate(${p.x} ${p.y})`);
      const c = plomadas.get(id);
      if (c) {
        const n = nodoDe(id);
        const abajo = n?.sub ? altoTriangulo(n.alt) : g.R + 18;
        c.setAttribute("x1", String(p.x));
        c.setAttribute("x2", String(p.x));
        c.setAttribute("y1", String(p.y + abajo));
        c.setAttribute("y2", String(g.rectaY - CHIP_ALTO / 2));
      }
    }
    for (const [llave, q] of puntas) {
      const l = aristas.get(llave);
      const a = llave === RAIZ ? origenRaiz(g) : pos.get(padreId(llave));
      if (!l || !a) continue;
      l.setAttribute("x1", String(a.x));
      l.setAttribute("y1", String(a.y));
      l.setAttribute("x2", String(q.x));
      l.setAttribute("y2", String(q.y));
    }
  };

  createEffect(
    on(
      () => [geo(), foto()] as const,
      ([g]) => {
        linea?.kill();
        const duration = vista().lento ? LENTO : MUEVE;
        const t = reducido() ? undefined : gsap.timeline({ onUpdate: pintar });
        const mover = (p: Punto, d: Punto) => {
          if (t) t.to(p, { ...d, duration, ease: "power2.inOut" }, 0);
          else Object.assign(p, d);
        };
        for (const [id, d] of g.destinos) {
          const p = pos.get(id);
          if (!p || !presentes.has(id)) pos.set(id, { ...d });
          else mover(p, d);
        }
        const metas = new Map<string, Punto>();
        for (const llave of llaves()) {
          const hijo = hijoDe(llave);
          const desde =
            llave === RAIZ ? origenRaiz(g) : g.destinos.get(padreId(llave));
          if (desde)
            metas.set(llave, (hijo !== null && g.destinos.get(hijo)) || desde);
        }
        for (const [llave, d] of metas) {
          const p = puntas.get(llave);
          if (p) mover(p, d);
          else {
            const a = llave === RAIZ ? d : pos.get(padreId(llave))!;
            puntas.set(llave, { ...a });
            mover(puntas.get(llave)!, d);
          }
        }
        presentes = new Set(g.destinos.keys());
        linea = t;
        pintar();
      },
    ),
  );
  onCleanup(() => linea?.kill());

  const tocaNodo = () =>
    Boolean(r.espera()) && r.paso().predice?.sobre === "nodo";

  const viajero = () => {
    const v = vista();
    if (v.viajero === undefined || v.foco === undefined) return undefined;
    const g = geo();
    const d = g.destinos.get(v.foco);
    if (!d) return undefined;
    return {
      x: Math.max(18, Math.min(g.ancho - 18, d.x + g.R + 16)),
      y: d.y - g.R - 8,
    };
  };

  const lograr = (...hechos: string[]) => {
    const nuevos = hechos.filter((id) => !logrados().has(id));
    if (nuevos.length) setLogrados(new Set([...logrados(), ...nuevos]));
  };
  const revisar = () => {
    if (avl.n === 7 && avl.altura() === 2) lograr("siete");
    if (errores().sinAlturas && avl.mentiras().length) lograr("miente");
    if (errores().nodoEquivocado && avl.rotos().length) lograr("zigzag");
  };
  const insertar = () => {
    const x = leerClave(entrada());
    if (x === undefined) return setAviso("Escribe un entero de 0 a 99.");
    if (avl.n >= MAX_CLAVES && !avl.enOrden().includes(x))
      return setAviso(`Caben ${MAX_CLAVES} claves. Reinicia para seguir.`);
    setAviso("");
    setEntrada("");
    const nuevos = avl.insertar(x, { breve: true });
    r.agregar(nuevos);
    if (nuevos.some((p) => p.rotacion === "doble")) lograr("doble");
    else if (nuevos.some((p) => p.rotacion === "simple")) lograr("simple");
    revisar();
  };
  const rotar = (giro: Lado) => {
    const x = leerClave(entrada());
    if (x === undefined || !avl.enOrden().includes(x))
      return setAviso("Toca el nodo que quieres girar.");
    if (!avl.puedeRotar(x, giro))
      return setAviso(
        `El ${x} no tiene hijo ${giro === "der" ? "izquierdo" : "derecho"} que pueda subir.`,
      );
    setAviso("");
    const habiaRotos = avl.rotos().length > 0;
    r.agregar(avl.rotarAMano(x, giro));
    if (habiaRotos && !equilibra() && avl.rotos().length === 0) lograr("mano");
    revisar();
  };
  const reiniciar = () => batch(() => r.poner(armar()));
  const cambiarError = (clave: keyof Errores, activo: boolean) => {
    const e = libre
      ? { ...errores(), [clave]: activo }
      : activo
        ? { [clave]: true }
        : {};
    setErrores(e);
    if (libre) avl.errores = e;
    else reiniciar();
  };
  const cambiarBalance = (activo: boolean) => {
    setEquilibra(activo);
    avl.equilibra = activo;
  };

  onMount(() => {
    if (!raiz) return;
    const medir = () => setAngosto(raiz!.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(raiz);
    onCleanup(() => observador.disconnect());
  });

  const lineas = () => {
    const p = r.paso();
    const codigo: readonly string[] = CODIGO[p.bloque];
    const activa =
      r.espera() || !p.linea
        ? -1
        : codigo.findIndex((l) => l.includes(p.linea!));
    return codigo.map((texto, k) => ({ texto, activa: k === activa }));
  };

  const hayCuentas = createMemo(() => r.pasos().some((p) => p.cuentas));
  const hayTabla = createMemo(() =>
    r.pasos().some((p) => p.tablaN !== undefined),
  );
  const conNumeros = () => {
    const m = vista().marcas;
    return m !== "no" && m !== "dentro";
  };

  const resumen = () => {
    const f = foto();
    const nombre = (id: Id | null) => {
      const n = f.nodos.find((m) => m.id === id);
      return n?.sub ? `subárbol ${n.sub}` : (n?.clave ?? "nada");
    };
    const texto = f.nodos
      .filter((n) => !n.sub)
      .map(
        (n) =>
          `${n.clave}: altura ${n.alt}, balance ${signo(n.bal)}, izquierdo ${nombre(n.izq)}, derecho ${nombre(n.der)}`,
      )
      .join("; ");
    return `Árbol${f.raiz === null ? " vacío" : ` con raíz ${nombre(f.raiz)}`}. ${texto}.`;
  };

  const interruptores = props.capitulo === "error" || libre ? ERRORES : [];
  const chipAncho = (sub: boolean) =>
    sub ? Math.min(64, geo().paso * 0.8) : Math.min(38, geo().paso - 4);
  const piezas = createMemo(() => {
    const out = new Map<number, string>();
    for (const p of r.pasos())
      for (const n of p.foto.nodos) out.set(n.clave, n.sub ?? String(n.clave));
    return [...out.entries()];
  });

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={hayCuentas()}>
        <div class="flex min-h-15 flex-wrap gap-1.5 sm:gap-2">
          <For each={vista().cuentas ?? []}>
            {(c) => (
              <Estacion
                nombre={c.nombre}
                valor={c.valor || "·"}
                activa={Boolean(c.activa)}
              />
            )}
          </For>
        </div>
      </Show>
      <Show when={libre}>
        <div class="flex min-h-15 flex-wrap gap-1.5 sm:gap-2">
          <Estacion nombre="claves" valor={String(foto().nodos.length)} />
          <Estacion
            nombre="altura real"
            valor={String(
              Math.max(
                ...foto()
                  .nodos.filter((n) => !n.perdido)
                  .map((n) => n.prof),
                -1,
              ),
            )}
            activa
          />
        </div>
      </Show>

      <svg
        role="group"
        aria-label={resumen()}
        viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
        class="my-auto h-auto w-full text-foreground"
      >
        <Show when={conRecta()}>
          <line
            x1="4"
            x2={geo().ancho - 4}
            y1={geo().rectaY}
            y2={geo().rectaY}
            stroke-width="1.5"
            class="stroke-border"
          />
          <For each={ids()}>
            {(id) => (
              <line
                ref={(el) => plomadas.set(id, el)}
                stroke-dasharray="2 5"
                opacity={nodoDe(id) ? 0.5 : 0}
                class="stroke-muted-foreground transition-opacity duration-300"
              />
            )}
          </For>
        </Show>

        <Show when={conPuntero()}>
          <g
            transform={`translate(${origenRaiz(geo()).x} ${origenRaiz(geo()).y})`}
          >
            <rect
              x="-44"
              y="-13"
              width="88"
              height="26"
              rx="13"
              stroke-width="1.5"
              class="fill-background stroke-border"
            />
            <text
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-muted-foreground text-[12px]"
            >
              padre
            </text>
          </g>
        </Show>

        <For each={llaves()}>
          {(llave) => {
            const hay = () =>
              llave === RAIZ
                ? conPuntero() && foto().raiz !== null
                : hijoDe(llave) !== null;
            const brilla = () => {
              const v = vista();
              const hijo = hijoDe(llave);
              return (
                (v.enlaces?.includes(llave) ?? false) ||
                (llave !== RAIZ &&
                  hijo !== null &&
                  (v.camino?.includes(hijo) ?? false) &&
                  (v.camino?.includes(padreId(llave)) ?? false))
              );
            };
            return (
              <line
                ref={(el) => aristas.set(llave, el)}
                opacity={hay() ? 1 : 0}
                stroke-width={brilla() ? 3 : 2}
                stroke-linecap="round"
                class={`transition-opacity duration-300 ${
                  brilla() ? "stroke-gold" : "stroke-muted-foreground"
                }`}
              />
            );
          }}
        </For>

        <For each={ids()}>
          {(id) => (
            <NodoVista
              nodo={() => nodoDe(id)}
              grupo={(el) => grupos.set(id, el)}
              R={() => geo().R}
              paso={() => geo().paso}
              marcas={() => vista().marcas}
              foco={() =>
                vista().foco === id || (vista().oro?.includes(id) ?? false)
              }
              apagado={() =>
                (vista().apagados?.includes(id) ?? false) ||
                Boolean(nodoDe(id)?.perdido)
              }
              malo={() => vista().malos?.includes(id) ?? false}
              delata={() => Boolean(errores().sinAlturas)}
              rotulo={() => vista().rotulos?.[id]}
              elegible={() =>
                Boolean(nodoDe(id)) && (tocaNodo() || (libre && !r.espera()))
              }
              etiqueta={() => {
                const n = nodoDe(id);
                const nombre = n?.sub
                  ? `Subárbol ${n.sub}`
                  : `Nodo ${n?.clave}`;
                return libre ? `Elegir: ${nombre}` : nombre;
              }}
              tocar={() => {
                if (tocaNodo()) r.responder(id);
                else if (libre) setEntrada(String(nodoDe(id)?.clave ?? ""));
              }}
            />
          )}
        </For>

        <Show when={conRecta()}>
          <For each={piezas()}>
            {([clave, texto]) => (
              <Ficha
                texto={texto}
                x={() =>
                  foto().nodos.some((n) => n.clave === clave)
                    ? geo().slot(clave)
                    : undefined
                }
                y={() => geo().rectaY}
                ancho={() => chipAncho(texto !== String(clave))}
                foco={() => vista().elegidas?.includes(clave) ?? false}
              />
            )}
          </For>
        </Show>

        <Viajero clave={() => vista().viajero} destino={viajero} />
      </svg>

      <Show when={hayTabla()}>
        <div
          role="table"
          aria-label="Mínimo de nodos para cada altura"
          class="grid grid-cols-9 gap-1"
        >
          <Index each={[0, 1, 2, 3, 4, 5, 6, 7, 8]}>
            {(h) => {
              const conocida = () => h() <= (vista().tablaN ?? -1);
              return (
                <div
                  role="row"
                  data-activa={h() === vista().tablaN ? "" : undefined}
                  class="escena-estacion flex flex-col items-center rounded-xl py-1"
                >
                  <span
                    role="rowheader"
                    class="type-caption text-muted-foreground"
                  >
                    h={h()}
                  </span>
                  <span role="cell" class="font-mono text-sm font-semibold">
                    {conocida() ? minimoDeNodos(h()) : "·"}
                  </span>
                </div>
              );
            }}
          </Index>
        </div>
      </Show>

      <p class="m-0 type-caption text-muted-foreground">
        <Show when={vista().falla}>
          <span class="font-semibold text-destructive">Fallo del árbol. </span>
        </Show>
        <Show
          when={hayTabla()}
          fallback={
            <>
              Cada pieza está encima de su lugar en la recta.
              <Show when={conNumeros()}>
                {" "}
                Bajo cada nodo, su altura h; a su derecha, su balance.
              </Show>
            </>
          }
        >
          Cada número dentro de un nodo es su altura.
        </Show>
      </p>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              insertar();
            }}
          >
            <label class="flex w-24 flex-col gap-1 type-caption">
              Clave
              <input
                class={CAMPO}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                inputMode="numeric"
                maxLength={2}
                autocomplete="off"
                placeholder="42"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              Insertar
            </button>
            <button type="button" class={BOTON} onClick={() => rotar("izq")}>
              Girar a la izquierda
            </button>
            <button type="button" class={BOTON} onClick={() => rotar("der")}>
              Girar a la derecha
            </button>
          </form>
          <Show when={aviso()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {aviso()}
            </p>
          </Show>
          <Retos retos={RETOS} logrados={logrados()} />
        </div>
      </Show>

      <Show when={interruptores.length}>
        <div class="flex flex-col">
          <Show when={libre}>
            <label class="flex min-h-11 items-center gap-2 type-caption">
              <input
                type="checkbox"
                checked={equilibra()}
                onChange={(e) => cambiarBalance(e.currentTarget.checked)}
              />
              Balance automático
            </label>
          </Show>
          <For each={interruptores}>
            {(o) => (
              <label class="flex min-h-11 items-center gap-2 type-caption">
                <input
                  type="checkbox"
                  checked={Boolean(errores()[o.clave])}
                  onChange={(e) =>
                    cambiarError(o.clave, e.currentTarget.checked)
                  }
                />
                {o.texto}
              </label>
            )}
          </For>
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}
