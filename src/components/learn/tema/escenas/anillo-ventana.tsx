/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
} from "solid-js";
import {
  maximoVentana,
  type FaseVentana,
  type PasoVentana,
} from "@lib/study/escenas/buffer-y-deque-usos";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { CAMPO, Estacion, Ficha, Rotulo, type Lugar } from "./piezas-pila-cola";

const SERIE = [4, 2, 12, 3, 5, 1];

type Linea = { texto: string; fases?: readonly FaseVentana[] };

const CODIGO: readonly Linea[] = [
  { texto: "para cada i:" },
  { texto: "    v ← datos[i]", fases: ["mira"] },
  { texto: "    mientras d no esté vacía y su último ≤ v:", fases: ["mira"] },
  { texto: "        quitar_atras(d)", fases: ["descarta"] },
  { texto: "    agregar_atras(d, i)", fases: ["entra"] },
  { texto: "    si frente(d) ya no está en la ventana:", fases: ["caduca"] },
  { texto: "        quitar_frente(d)", fases: ["caduca"] },
  { texto: "    si la ventana está completa:" },
  { texto: "        anotar datos[frente(d)]", fases: ["maximo"] },
];

function Marco(props: {
  x: () => number;
  w: () => number;
  y: number;
  h: number;
  visible: () => boolean;
}) {
  let el: SVGRectElement | undefined;
  createEffect(
    () => [props.x(), props.w(), props.visible()] as const,
    ([x, w, visible]) => {
      if (!el) return;
      const attr = { x, width: w };
      gsap.killTweensOf(el);
      if (reducido()) gsap.set(el, { attr, opacity: visible ? 1 : 0 });
      else
        gsap.to(el, {
          attr,
          opacity: visible ? 1 : 0,
          duration: 0.5,
          ease: "power2.inOut",
        });
    },
  );
  onCleanup(() => gsap.killTweensOf(el ?? []));
  return (
    <rect
      ref={el}
      y={props.y}
      height={props.h}
      rx="12"
      fill="none"
      stroke-width="2.5"
      opacity="0"
      class="stroke-foreground"
    />
  );
}

export function leerSerie(texto: string) {
  const trozos = texto.split(/[\s,;]+/).filter(Boolean);
  if (trozos.length < 3 || trozos.length > 10) return undefined;
  const numeros = trozos.map(Number);
  return numeros.every((n) => Number.isInteger(n) && n >= 0 && n < 1000)
    ? numeros
    : undefined;
}

export function AnilloVentana() {
  let raiz: HTMLDivElement | undefined;
  const [serie, setSerie] = createSignal<readonly number[]>(SERIE);
  const [k, setK] = createSignal(3);
  const [angosto, setAngosto] = createSignal(false);
  const [entrada, setEntrada] = createSignal(SERIE.join(", "));
  const [aviso, setAviso] = createSignal("");

  const r = usarRecorrido<PasoVentana>({
    raiz: () => raiz,
    inicial: () => maximoVentana(serie(), k()).pasos,
    tiempo: 1500,
  });
  const visto = createMemo(() =>
    r.espera() && r.paso().ocultar ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const tocar = () => Boolean(r.espera()) && r.paso().toca === "deque";

  const A = () => (angosto() ? 340 : 760);
  const celda = () => Math.min(angosto() ? 54 : 84, (A() - 8) / serie().length);
  const x0 = () => (A() - celda() * serie().length) / 2;
  const fichaW = () => (angosto() ? 58 : 84);

  const lugarDeque = (i: number): Lugar | undefined => {
    const orden = visto().deque.indexOf(i);
    if (orden < 0) return undefined;
    return {
      x: 54 + orden * (fichaW() + 8),
      y: 134,
      w: fichaW(),
      h: 60,
    };
  };
  const nace = (i: number) => ({ x: x0() + i * celda(), y: 34 });

  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.fases?.includes(visto().fase),
    }));

  const usar = (valores: readonly number[], ventana: number) => {
    setSerie(valores);
    setK(ventana);
    setAviso("");
    r.poner(maximoVentana(valores, ventana).pasos);
  };
  const probar = () => {
    const valores = leerSerie(entrada());
    if (!valores)
      return void setAviso(
        "Escribe de 3 a 10 enteros entre 0 y 999, separados por comas.",
      );
    usar(valores, Math.min(k(), valores.length));
  };

  onSettled(() => {
    if (!raiz) return;
    const medir = () => setAngosto(raiz!.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(raiz);
    return () => observador.disconnect();
  });

  const foco = () => (r.espera() ? undefined : visto().foco);
  const llegaTexto = () => {
    const i = visto().i;
    return i < 0 ? "·" : String(serie()[i]);
  };
  const ventana = () => {
    const p = visto();
    if (p.i < 0) return "·";
    return `${p.desde} a ${p.i}`;
  };
  const candidatos = () =>
    visto()
      .deque.map((q) => serie()[q])
      .join(", ");

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-3 gap-1.5 sm:gap-2">
        <Estacion nombre="llega" valor={llegaTexto()} />
        <Estacion nombre="ventana" valor={ventana()} />
        <Estacion
          nombre="operaciones"
          valor={String(visto().operaciones)}
          activa={!r.espera() && visto().fase === "descarta"}
        />
      </div>

      <svg
        role="group"
        aria-label={`Serie ${serie().join(", ")}. Candidatos: ${candidatos() || "ninguno"}.`}
        viewBox={`0 0 ${A()} 230`}
        class="h-auto w-full text-foreground"
      >
        <Rotulo
          x={Math.max(4, x0())}
          y={16}
          texto={`Las temperaturas, con su ventana de ${k()} días`}
        />
        <For each={serie()}>
          {(v, i) => {
            const dentro = () => {
              const p = visto();
              return p.i >= 0 && i() >= p.desde && i() <= p.i;
            };
            return (
              <g>
                <rect
                  x={x0() + i() * celda() + 3}
                  y={34}
                  width={celda() - 6}
                  height={52}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={foco() === i() ? "" : undefined}
                  class={[
                    "transition-colors duration-200",
                    i() <= visto().i
                      ? "escena-cubeta"
                      : "fill-none stroke-border",
                  ]}
                />
                <text
                  x={x0() + (i() + 0.5) * celda()}
                  y={56}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "font-mono text-[18px] font-semibold",
                    dentro() ? "fill-foreground" : "fill-muted-foreground",
                  ]}
                >
                  {v}
                </text>
                <text
                  x={x0() + (i() + 0.5) * celda()}
                  y={78}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[11px]"
                >
                  {i()}
                </text>
              </g>
            );
          }}
        </For>
        <Marco
          x={() => x0() + visto().desde * celda() - 1}
          w={() => (Math.max(visto().i, 0) - visto().desde + 1) * celda() + 2}
          y={28}
          h={64}
          visible={() => visto().i >= 0}
        />

        <Rotulo
          x={4}
          y={118}
          texto="La deque de candidatos, de mayor a menor"
        />
        <text x={2} y={160} class="fill-muted-foreground text-[13px]">
          frente
        </text>
        <rect
          x={48}
          y={128}
          width={A() - 52}
          height={72}
          rx="12"
          stroke-width="1.5"
          stroke-dasharray="4 4"
          class="fill-none stroke-border"
        />
        <text
          x={A() - 8}
          y={220}
          text-anchor="end"
          class="fill-muted-foreground text-[13px]"
        >
          ← entra y sale por atrás · sale por el frente si caduca
        </text>

        <For each={serie().map((_, i) => i)}>
          {(i) => (
            <Ficha
              lugar={() => lugarDeque(i)}
              nace={() => nace(i)}
              texto={() => String(serie()[i])}
              detalle={() => `pos ${i}`}
              foco={() => foco() === i}
              peligro={() =>
                !r.espera() &&
                foco() === i &&
                (visto().fase === "descarta" || visto().fase === "caduca")
              }
              elegible={() => tocar() && visto().deque.includes(i)}
              tocar={() => r.responder(i)}
              etiqueta={() => `Candidato ${serie()[i]}, posición ${i}`}
            />
          )}
        </For>
      </svg>

      <div class="flex min-h-11 flex-wrap items-center gap-2">
        <span class="type-caption text-muted-foreground">
          Máximo de cada ventana
        </span>
        <For each={visto().maximos}>
          {(m, i) => (
            <span
              data-activa={
                !r.espera() &&
                visto().fase === "maximo" &&
                i() === visto().maximos.length - 1
                  ? ""
                  : undefined
              }
              class="escena-estacion flex min-h-9 items-center rounded-xl px-2.5 font-mono"
            >
              {m}
            </span>
          )}
        </For>
      </div>

      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            probar();
          }}
        >
          <label class="flex min-w-0 flex-1 basis-56 flex-col gap-1 type-caption">
            Tu serie
            <input
              class={CAMPO}
              value={entrada()}
              onInput={(e) => setEntrada(e.currentTarget.value)}
              autocomplete="off"
            />
          </label>
          <button type="submit" class={BOTON}>
            Probar
          </button>
        </form>
        <div class="flex flex-wrap items-center gap-2">
          <span class="type-caption text-muted-foreground">Ventana de</span>
          <For each={[2, 3, 4]}>
            {(n) => (
              <button
                type="button"
                aria-pressed={k() === n ? "true" : "false"}
                class={k() === n ? PRINCIPAL : BOTON}
                onClick={() => usar(serie(), n)}
              >
                {n}
              </button>
            )}
          </For>
        </div>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
      </div>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={() => usar(serie(), k())} />
      </Lateral>
    </div>
  );
}
