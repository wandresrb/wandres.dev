/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
} from "solid-js";
import {
  CARPETA_HONDA,
  CARPETA_INICIAL,
  agregarArchivo,
  agregarCarpeta,
  colocarArbol,
  medirCarpetas,
  quitarCarpeta,
  trazarBucles,
  trazarContar,
  type Carpeta,
  type Edicion,
  type PasoCarpetas,
} from "@lib/study/escenas/recursion";
import { BOTON, Lateral, reducido } from "./comun";
import { Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

export type Capitulo = "bucles" | "recursiva" | "piezas";

const BUCLES = [
  "función contar(carpeta):",
  "    total ← archivos sueltos de carpeta",
  "    para cada sub en subcarpetas(carpeta):",
  "        total ← total + archivos sueltos de sub",
  "        para cada sub2 en subcarpetas(sub):",
  "            total ← total + archivos sueltos de sub2",
  "    devolver total",
];

const RECURSIVA = [
  "función contar(carpeta):",
  "    total ← número de archivos sueltos de carpeta",
  "    para cada sub en subcarpetas(carpeta):",
  "        total ← total + contar(sub)",
  "    devolver total",
];

function todas(c: Carpeta): Carpeta[] {
  return [c, ...c.hijas.flatMap(todas)];
}

export default function EscenaCarpetas(props: { capitulo: Capitulo }) {
  const bucles = props.capitulo === "bucles";
  let raiz: HTMLDivElement | undefined;
  let chip: SVGGElement | undefined;
  const piezas = props.capitulo === "piezas";
  const [arbol, setArbol] = createSignal(
    props.capitulo === "recursiva" ? CARPETA_HONDA : CARPETA_INICIAL,
  );
  const [elegida, setElegida] = createSignal(
    props.capitulo === "recursiva" ? "E" : "D",
  );
  const [error, setError] = createSignal("");
  const correr = (c: Carpeta, preguntar: boolean): PasoCarpetas[] =>
    bucles ? trazarBucles(c) : trazarContar(c, preguntar && !piezas, piezas);
  const r = usarPasos(
    () => raiz,
    () => correr(arbol(), true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;

  const grande = () => lienzo() >= 480;
  const anchoC = () => (grande() ? 76 : 54);
  const altoC = () => (grande() ? 54 : 40);
  const fila = () => (grande() ? 104 : 84);
  const plano = createMemo(() =>
    colocarArbol(
      arbol(),
      (c) => c.hijas,
      (c) => c.id,
    ),
  );
  const celda = () => Math.min(130, lienzo() / plano().hojas);
  const x0 = () => (lienzo() - celda() * plano().hojas) / 2;
  const xDe = (id: string) =>
    x0() + (plano().lugares.get(id)!.x + 0.5) * celda();
  const yDe = (id: string) => plano().lugares.get(id)!.fila * fila() + 12;
  const alto = () => plano().hondura * fila() + 12;
  const carpetas = createMemo(() => todas(arbol()));

  const editar = (e: Edicion) => {
    if (!e.ok) return setError(e.error);
    setError("");
    setArbol(e.raiz);
    setElegida(e.nueva);
    const pasos = correr(e.raiz, false);
    r.cargar(pasos);
    if (bucles) r.irA(pasos.length - 1);
  };

  createEffect(
    () => {
      const step = paso();
      const v = step.vuelo;
      if (!v) return { step };
      return {
        step,
        from: { x: xDe(v.desde), y: yDe(v.desde) + altoC() / 2 },
        to: { x: xDe(v.hasta), y: yDe(v.hasta) + altoC() / 2 },
      };
    },
    (next, prev) => {
      if (next.step === prev?.step) return;
      const { from, to } = next;
      if (!chip || !from || !to || reducido()) return;
      gsap.killTweensOf(chip);
      gsap.fromTo(
        chip,
        { x: from.x, y: from.y, opacity: 1 },
        {
          x: to.x,
          y: to.y,
          duration: 0.55,
          ease: "power2.inOut",
          onComplete: () => void gsap.to(chip!, { opacity: 0, duration: 0.15 }),
        },
      );
    },
  );

  const linea = (): number | undefined => {
    const p = paso();
    if (bucles) {
      if (p.fase === "fin") return 6;
      return [1, 3, 5][plano().lugares.get(p.activa ?? "")?.fila ?? 0];
    }
    if (p.fase === "entra") return 1;
    if (p.fase === "llama" || p.fase === "recibe") return 3;
    if (p.fase === "devuelve" || p.fase === "fin") return 4;
    return undefined;
  };
  const lineas = () =>
    (bucles ? BUCLES : RECURSIVA).map((texto, k) => ({
      texto,
      activa: !r.espera() && k === linea(),
    }));

  const nota = (c: Carpeta) => {
    const p = paso();
    if (bucles) return undefined;
    const v = p.cuentas[c.id];
    if (v === undefined) return undefined;
    if (r.espera() && c.id === arbol().id) return "?";
    return p.listas.includes(c.id) ? `responde ${v}` : `lleva ${v}`;
  };
  const faltan = (id: string) => paso().fuera.includes(id);

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Archivos contados"
          valor={r.espera() ? "?" : String(paso().total)}
          activa={paso().fase === "fin"}
        />
        <Dato
          nombre="Archivos que hay"
          valor={String(medirCarpetas(arbol()).archivos)}
        />
        <Dato nombre="Niveles" valor={String(plano().hondura)} />
        <Show when={!bucles}>
          <Dato
            nombre="Carpetas esperando"
            valor={String(paso().pila.length)}
          />
        </Show>
      </div>

      <svg
        role="group"
        aria-label={`Árbol de ${carpetas().length} carpetas en ${plano().hondura} niveles. Cada carpeta muestra sus archivos sueltos.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={carpetas()}>
          {(c) => (
            <For each={c.hijas}>
              {(h) => (
                <line
                  x1={xDe(c.id)}
                  y1={yDe(c.id) + altoC()}
                  x2={xDe(h.id)}
                  y2={yDe(h.id)}
                  stroke-width={
                    paso().pila.includes(c.id) && paso().pila.includes(h.id)
                      ? 2.5
                      : 1.5
                  }
                  class={
                    paso().pila.includes(c.id) && paso().pila.includes(h.id)
                      ? "stroke-gold"
                      : "stroke-border"
                  }
                />
              )}
            </For>
          )}
        </For>
        <For each={carpetas()}>
          {(c) => {
            const elegir = () => {
              setElegida(c.id);
              setError("");
            };
            return (
              <g
                role="button"
                tabindex="0"
                aria-pressed={elegida() === c.id ? "true" : "false"}
                aria-label={`Carpeta ${c.id}, ${c.archivos} archivos sueltos`}
                class="cursor-pointer focus-ring"
                transform={`translate(${xDe(c.id) - anchoC() / 2} ${yDe(c.id)})`}
                onClick={elegir}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    elegir();
                  }
                }}
              >
                <rect
                  x={-2}
                  y={-6}
                  width={anchoC() + 4}
                  height={altoC() + 12}
                  fill="transparent"
                />
                <path
                  d={`M0 8 a6 6 0 0 1 6 -6 h14 l7 7 h${anchoC() - 33} a6 6 0 0 1 6 6 v${altoC() - 21} a6 6 0 0 1 -6 6 h-${anchoC() - 12} a6 6 0 0 1 -6 -6 z`}
                  stroke-width="1.5"
                  stroke-dasharray={faltan(c.id) ? "4 3" : undefined}
                  data-foco={paso().activa === c.id ? "" : undefined}
                  data-elegible={
                    paso().pila.includes(c.id) || paso().listas.includes(c.id)
                      ? ""
                      : undefined
                  }
                  class={
                    faltan(c.id)
                      ? "fill-destructive/15 stroke-destructive"
                      : "escena-cubeta transition-colors duration-200"
                  }
                />
                <text
                  x={anchoC() / 2}
                  y={altoC() / 2 + 5}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[16px] font-semibold"
                >
                  {c.archivos}
                </text>
                <text
                  x={8}
                  y={-1}
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {c.id}
                  {elegida() === c.id ? " ●" : ""}
                </text>
                <Show when={nota(c)}>
                  <text
                    x={anchoC() / 2}
                    y={altoC() + 14}
                    text-anchor="middle"
                    class="fill-foreground font-mono text-[12px] font-semibold"
                  >
                    {nota(c)}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <g ref={chip} opacity="0">
          <circle r="14" class="fill-gold" />
          <text
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-background font-mono text-[14px] font-semibold"
          >
            {paso().vuelo?.valor}
          </text>
        </g>
      </svg>

      <div class="flex flex-col gap-2 border-t border-border pt-3">
        <p class="m-0 type-caption text-muted-foreground">
          Toca una carpeta para elegirla. Ahora está elegida la {elegida()}.
        </p>
        <div class="flex flex-wrap gap-1.5">
          <button
            type="button"
            class={BOTON}
            onClick={() => editar(agregarCarpeta(arbol(), elegida()))}
          >
            Meter una carpeta
          </button>
          <button
            type="button"
            class={BOTON}
            onClick={() => editar(agregarArchivo(arbol(), elegida()))}
          >
            Meter un archivo
          </button>
          <button
            type="button"
            class={BOTON}
            onClick={() => editar(quitarCarpeta(arbol(), elegida()))}
          >
            Quitarla
          </button>
        </div>
        <Show when={error()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {error()}
          </p>
        </Show>
      </div>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}
