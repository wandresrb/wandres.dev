/** @jsxImportSource @solidjs/web */
import { CheckIcon, XIcon } from "@ui/solid/icons";
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import {
  TOTAL_CLAVES,
  medir,
  type Escenario,
  type Muestra,
} from "@lib/study/escenas/costo-hash";
import { BOTON, Lateral, PRINCIPAL, reducido, usarControl } from "./comun";
import type { crearGrafica } from "./grafica-costo";

type Fila = "buscar" | "insertar" | "rehash";

const ESCENARIOS: { id: Escenario; nombre: string }[] = [
  { id: "duplicar", nombre: "Duplica" },
  { id: "sumar", nombre: "Suma 8 cubetas" },
  { id: "fija", nombre: "Nunca crece" },
  { id: "colisiones", nombre: "Todas chocan" },
];

const FILAS: { id: Fila; nombre: string; grafica: string }[] = [
  {
    id: "buscar",
    nombre: "buscar",
    grafica: "Comparaciones de media para encontrar una clave",
  },
  {
    id: "insertar",
    nombre: "insertar",
    grafica: "Operaciones de media por inserción",
  },
  {
    id: "rehash",
    nombre: "insertar con rehash",
    grafica: "Operaciones de cada inserción",
  },
];

const VEREDICTOS: Record<
  Escenario,
  Record<Fila, { costo: string; condicion: string; cumple?: boolean }>
> = {
  duplicar: {
    buscar: {
      costo: "O(1) esperado",
      condicion: "Buen hash y α acotado",
      cumple: true,
    },
    insertar: {
      costo: "O(1) amortizado",
      condicion: "Cada rehash de n claves compra otras n claves baratas",
      cumple: true,
    },
    rehash: { costo: "O(n)", condicion: "Esa llamada suelta" },
  },
  sumar: {
    buscar: {
      costo: "O(1) esperado",
      condicion: "Buen hash y α acotado",
      cumple: true,
    },
    insertar: {
      costo: "O(n) amortizado",
      condicion: "Cada 6 claves las mueve todas: el rehash nunca se diluye",
      cumple: false,
    },
    rehash: { costo: "O(n)", condicion: "Llega cada 6 claves" },
  },
  fija: {
    buscar: {
      costo: "O(n)",
      condicion: "Sin crecer, α no tiene límite",
      cumple: false,
    },
    insertar: {
      costo: "O(n)",
      condicion: "Recorre la cadena para saber si la clave ya está",
      cumple: false,
    },
    rehash: { costo: "No ocurre", condicion: "Esta tabla no crece" },
  },
  colisiones: {
    buscar: {
      costo: "O(n)",
      condicion: "Sin reparto, todas forman una sola cadena",
      cumple: false,
    },
    insertar: {
      costo: "O(n)",
      condicion: "Cada clave recorre la cadena entera",
      cumple: false,
    },
    rehash: {
      costo: "O(n)",
      condicion: "Crecer no separa claves que siempre dan 0",
      cumple: false,
    },
  },
};

const CRECER: Record<Escenario, string[]> = {
  duplicar: [
    "función crecer(t):",
    "    viejas ← t.cubetas",
    "    t.m ← t.m × 2",
    "    para cada par en viejas:",
    "        recolocar par  # una operación",
  ],
  sumar: [
    "función crecer(t):",
    "    viejas ← t.cubetas",
    "    t.m ← t.m + 8",
    "    para cada par en viejas:",
    "        recolocar par  # una operación",
  ],
  fija: [
    "función poner(t, clave):",
    "    # nunca llama a crecer",
    "    c ← hash(clave) mod t.m",
    "    recorrer t.cubetas[c]",
    "    agregar clave",
  ],
  colisiones: [
    "función hash(clave):",
    "    devolver clave × 4096  # mala idea",
    "",
    "# 4096 mod m = 0 con estas m:",
    "# todas caen en la cubeta 0",
  ],
};

const ALTO = 124;
const ANCHO = 1000;
const ANGOSTO = 420;
const BASE = ALTO - 24;

const medidas = Object.fromEntries(
  ESCENARIOS.map((e) => [e.id, medir(e.id)]),
) as Record<Escenario, Muestra[]>;

const uno = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 1 });

interface Punto {
  cx: number;
  cy: number;
  r: number;
}

function colocar(s: Muestra, ancho: number): Map<number, Punto> {
  const celda = ancho / s.m;
  const r = Math.min(6, Math.max(2.4, celda * 0.4));
  const mayor = Math.max(...s.cubetas.map((c) => c.length));
  const paso = Math.min(r * 2 + 1.5, (BASE - 8) / mayor);
  const puntos = new Map<number, Punto>();
  s.cubetas.forEach((cadena, b) =>
    cadena.forEach((clave, k) =>
      puntos.set(clave, {
        cx: celda * (b + 0.5),
        cy: BASE - r - 2 - k * paso,
        r,
      }),
    ),
  );
  return puntos;
}

export default function EscenaCosto() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  let cifra: HTMLSpanElement | undefined;
  const puntos: SVGCircleElement[] = [];

  const [escenario, setEscenario] = createSignal<Escenario>("duplicar");
  const [fila, setFila] = createSignal<Fila>("rehash");
  const [n, setN] = createSignal(0);
  const [sonando, setSonando] = createSignal(false);
  const [volando, setVolando] = createSignal(false);
  const [ancho, setAncho] = createSignal(ANCHO);
  const [pregunta, setPregunta] = createSignal(false);
  const [preguntada, setPreguntada] = createSignal(false);
  const [respuesta, setRespuesta] = createSignal("");
  const [grafica, setGrafica] = createSignal<ReturnType<typeof crearGrafica>>();

  const datos = () => medidas[escenario()];
  const muestra = () => (n() > 0 ? datos()[n() - 1] : undefined);
  const rehashes = createMemo(() =>
    datos()
      .filter((s) => s.recolocadas > 0)
      .map((s) => s.n),
  );
  const ultimoRehash = () => {
    const hasta = rehashes()
      .filter((r) => r <= n())
      .at(-1);
    return hasta ? datos()[hasta - 1] : undefined;
  };

  const valores = (e: Escenario, f: Fila) =>
    medidas[e].map((s) =>
      f === "buscar" ? s.buscar : f === "insertar" ? s.promedio : s.costo,
    );
  const nombreDe = (e: Escenario) => ESCENARIOS.find((x) => x.id === e)!.nombre;
  const vista = () => {
    const f = fila();
    const e = escenario();
    const mios = valores(e, f);
    const conReferencia = e !== "duplicar" && f !== "rehash";
    const base = valores("duplicar", f);
    return {
      forma: f === "rehash" ? ("barras" as const) : ("linea" as const),
      serie: { nombre: nombreDe(e), valores: mios },
      referencia: conReferencia
        ? { nombre: "Duplica", valores: base }
        : undefined,
      resaltados: new Set(rehashes().map((r) => r - 1)),
      hasta: n(),
    };
  };

  let reproduccion: gsap.core.Tween | undefined;
  const parar = () => {
    reproduccion?.kill();
    reproduccion = undefined;
    setSonando(false);
  };
  const sonar = () => {
    if (n() >= TOTAL_CLAVES) setN(0);
    flush();
    const avance = { n: n() };
    setSonando(true);
    reproduccion = gsap.to(avance, {
      n: TOTAL_CLAVES,
      duration: (TOTAL_CLAVES - n()) * 0.085,
      ease: "none",
      onUpdate: () => {
        const v = Math.floor(avance.n);
        if (v !== n()) setN(v);
      },
      onComplete: parar,
    });
  };
  const mover = (v: number) => {
    parar();
    setN(v);
  };
  const cambiar = (e: Escenario) => {
    parar();
    setRespuesta("");
    if (e === "sumar" && !preguntada()) {
      setPregunta(true);
      return;
    }
    setPregunta(false);
    setEscenario(e);
  };
  const responder = (plano: boolean) => {
    setPregunta(false);
    setPreguntada(true);
    setRespuesta(
      plano
        ? "No se queda plano: mira cómo sube. Cada 6 claves toca mover todas, y con cada vez más claves ese costo nunca se reparte."
        : "Eso es. Cada 6 claves toca mover todas, y con cada vez más claves ese costo nunca se reparte.",
    );
    setEscenario("sumar");
    setFila("insertar");
    setN(0);
    flush();
    sonar();
  };

  let anterior: Muestra | undefined;
  createEffect(
    () => ({ s: muestra(), scenario: escenario(), width: ancho() }),
    ({ s, width }) => {
      const antes = anterior;
      anterior = s;
      const destino = s ? colocar(s, width) : undefined;
      const hayRehash = s && antes && s.m !== antes.m && s.n === antes.n + 1;
      const quieto = reducido();
      if (hayRehash && !quieto) {
        setVolando(true);
        gsap.delayedCall(1, () => setVolando(false));
        if (reproduccion)
          gsap.fromTo(
            reproduccion,
            { timeScale: 0.04 },
            { timeScale: 1, duration: 1.2, ease: "power3.in" },
          );
        if (cifra)
          gsap.fromTo(
            cifra,
            { scale: 1.5 },
            { scale: 1, duration: 0.6, ease: "back.out(3)" },
          );
      }
      puntos.forEach((el, i) => {
        const p = destino?.get(i);
        gsap.killTweensOf(el);
        el.removeAttribute("data-vuela");
        if (!p) {
          gsap.set(el, { opacity: 0 });
          return;
        }
        const attr = { cx: p.cx, cy: p.cy, r: p.r };
        if (quieto) gsap.set(el, { attr, opacity: 1 });
        else if (hayRehash) {
          el.setAttribute("data-vuela", "");
          gsap.to(el, {
            attr,
            opacity: 1,
            duration: 0.7,
            delay: (i / destino!.size) * 0.35,
            ease: "power3.inOut",
            onComplete: () => el.removeAttribute("data-vuela"),
          });
        } else if (i === (s?.n ?? 0) - 1 && antes?.n === i) {
          gsap.fromTo(
            el,
            { attr: { cx: p.cx, cy: 0, r: p.r }, opacity: 0 },
            {
              attr: { cy: p.cy },
              opacity: 1,
              duration: 0.3,
              ease: "power2.in",
            },
          );
        } else gsap.to(el, { attr, opacity: 1, duration: 0.2 });
      });
    },
  );

  createEffect(
    () => [escenario(), fila()],
    () => undefined,
    { defer: true },
  );
  let clavePintada = "";
  createEffect(
    () => ({ g: grafica(), v: vista(), clave: `${escenario()}/${fila()}` }),
    ({ g, v, clave }) => {
      if (!g) return;
      g.pintar(v, clave !== clavePintada, !reducido());
      clavePintada = clave;
    },
  );

  onSettled(() => {
    if (!raiz || !lienzo) return;
    const medirme = () => {
      setAncho(raiz!.clientWidth < 620 ? ANGOSTO : ANCHO);
      grafica()?.medir();
    };
    medirme();
    const observador = new ResizeObserver(medirme);
    observador.observe(raiz);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./grafica-costo").then(({ crearGrafica }) => {
      if (vivo) setGrafica(crearGrafica(lienzo!, mover));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
      parar();
    };
  });

  const lineas = () =>
    CRECER[escenario()].map((texto) => ({
      texto,
      activa: volando() && /recolocar|t\.m ←/.test(texto),
    }));

  usarControl(() => raiz, {
    siguiente: () => {
      const proximo = rehashes().find((r) => r > n());
      if (!proximo) return false;
      mover(proximo);
      return true;
    },
    anterior: () => {
      if (n() === 0) return false;
      mover(
        rehashes()
          .filter((r) => r < n())
          .at(-1) ?? 0,
      );
      return true;
    },
    alternar: () => (sonando() ? parar() : sonar()),
    pausar: parar,
    estado: () => ({
      i: rehashes().filter((r) => r <= n()).length,
      total: rehashes().length + 1,
      sonando: sonando(),
      bloqueada: pregunta(),
    }),
  });

  const ahora = (f: Fila) => {
    const s = muestra();
    if (!s) return "·";
    if (f === "buscar")
      return `${uno(s.buscar)} ${uno(s.buscar) === "1" ? "comparación" : "comparaciones"}`;
    if (f === "insertar") return `${uno(s.promedio)} operaciones`;
    const r = ultimoRehash();
    return r ? `${r.costo} operaciones, clave ${r.n}` : "Ninguno aún";
  };
  const relato = () => {
    if (respuesta()) return respuesta();
    const s = muestra();
    if (!s)
      return "La tabla empieza con 8 cubetas y recibirá 100 claves. Cada punto de abajo es una clave en su cubeta.";
    if (s.recolocadas > 0)
      return `La clave ${s.n} superó el límite de carga: ${s.recolocadas} claves se mueven a ${s.m} cubetas. Esta inserción cuesta ${s.costo} operaciones.`;
    return `Clave ${s.n}: ${s.costo} ${s.costo === 1 ? "operación" : "operaciones"}. De media, ${uno(s.promedio)} por inserción.`;
  };

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Qué hace esta tabla"
        class="flex flex-wrap items-center gap-2"
      >
        <For each={ESCENARIOS}>
          {(e) => (
            <button
              type="button"
              aria-pressed={escenario() === e.id ? "true" : "false"}
              class={escenario() === e.id ? PRINCIPAL : BOTON}
              onClick={() => cambiar(e.id)}
            >
              {e.nombre}
            </button>
          )}
        </For>
      </div>

      <div class="flex min-w-0 flex-col gap-2">
        <div class="flex items-end justify-between gap-4">
          <p class="m-0 type-label text-muted-foreground">
            {FILAS.find((f) => f.id === fila())!.grafica}
          </p>
          <p class="m-0 flex shrink-0 items-baseline gap-2 type-caption text-muted-foreground">
            Esta inserción
            <span
              ref={cifra}
              class="inline-block origin-right font-mono text-2xl font-semibold text-foreground"
            >
              {muestra()?.costo ?? "·"}
            </span>
          </p>
        </div>
        <div
          ref={lienzo}
          role="img"
          aria-label={`${FILAS.find((f) => f.id === fila())!.grafica}, con ${nombreDe(escenario())}. Los datos están en la tabla de abajo.`}
          class="costo-grafica h-[clamp(13rem,30dvh,22rem)] w-full cursor-pointer"
        />
      </div>

      <svg
        role="img"
        aria-label={`${n()} claves en ${muestra()?.m ?? 8} cubetas`}
        viewBox={`0 0 ${ancho()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <line
          x1="0"
          x2={ancho()}
          y1={BASE}
          y2={BASE}
          stroke-width="3"
          stroke-dasharray={`${Math.max(1, ancho() / (muestra()?.m ?? 8) - 1.5)} 1.5`}
          class="stroke-muted-foreground/60"
        />
        <text
          x="0"
          y={ALTO - 6}
          class="fill-muted-foreground font-mono text-[13px]"
        >
          {muestra()?.m ?? 8} cubetas
        </text>
        <text
          x={ancho()}
          y={ALTO - 6}
          text-anchor="end"
          class="fill-muted-foreground font-mono text-[13px]"
        >
          α = {uno(n() / (muestra()?.m ?? 8))}
        </text>
        <For each={Array.from({ length: TOTAL_CLAVES }, (_, i) => i)}>
          {(i) => (
            <circle
              ref={(el) => (puntos[i] = el)}
              class="costo-punto opacity-0"
              cx="0"
              cy="0"
              r="0"
            />
          )}
        </For>
      </svg>

      <label class="flex min-h-11 min-w-48 flex-1 items-center gap-3 type-caption text-muted-foreground">
        <span class="shrink-0">Claves</span>
        <input
          type="range"
          min="0"
          max={TOTAL_CLAVES}
          value={n()}
          class="min-w-0 flex-1 accent-(--gold)"
          onInput={(e) => mover(e.currentTarget.valueAsNumber)}
        />
        <span class="w-8 shrink-0 text-right font-mono text-foreground">
          {n()}
        </span>
      </label>

      <table class="costo-tabla w-full border-separate border-spacing-y-1 text-left">
        <caption class="sr-only">
          Costo de cada operación con esta tabla. Elige una fila para verla en
          la gráfica.
        </caption>
        <thead>
          <tr class="type-caption text-muted-foreground">
            <th scope="col" class="px-3 font-normal">
              Operación
            </th>
            <th scope="col" class="px-3 font-normal">
              Costo
            </th>
            <th scope="col" class="px-3 text-right font-normal">
              Medido
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={FILAS}>
            {(f) => {
              const veredicto = () => VEREDICTOS[escenario()][f.id];
              return (
                <tr
                  data-activa={fila() === f.id ? "" : undefined}
                  class="costo-fila"
                >
                  <th scope="row" class="px-3 py-2 font-normal">
                    <button
                      type="button"
                      aria-pressed={fila() === f.id ? "true" : "false"}
                      class="costo-elegir focus-ring type-label text-foreground"
                      onClick={() => setFila(f.id)}
                    >
                      {f.nombre}
                    </button>
                    <span class="flex items-center gap-1.5 type-caption text-muted-foreground">
                      <Show when={veredicto().cumple === true}>
                        <CheckIcon
                          aria-hidden="true"
                          class="size-3.5 shrink-0"
                        />
                      </Show>
                      <Show when={veredicto().cumple === false}>
                        <XIcon
                          aria-hidden="true"
                          class="size-3.5 shrink-0 text-destructive"
                        />
                      </Show>
                      {veredicto().condicion}
                    </span>
                  </th>
                  <td class="px-3 py-2 font-mono text-sm whitespace-nowrap">
                    {veredicto().costo}
                  </td>
                  <td class="px-3 py-2 text-right font-mono text-sm text-muted-foreground">
                    {ahora(f.id)}
                  </td>
                </tr>
              );
            }}
          </For>
        </tbody>
      </table>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Show
          when={pregunta()}
          fallback={
            <p
              aria-live={sonando() ? "off" : "polite"}
              class="m-0 type-body-sm"
            >
              {relato()}
            </p>
          }
        >
          <div class="escena-estacion flex flex-col gap-3 rounded-2xl p-4">
            <p class="m-0 type-body-sm">
              Antes de mirar: si en vez de duplicar sumas 8 cubetas, ¿qué hace
              el promedio por inserción al llegar más claves?
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                class={BOTON}
                onClick={() => responder(true)}
              >
                Se queda plano
              </button>
              <button
                type="button"
                class={BOTON}
                onClick={() => responder(false)}
              >
                Sube sin parar
              </button>
            </div>
          </div>
        </Show>
      </Lateral>
    </div>
  );
}
