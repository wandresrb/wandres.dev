/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createSignal, onSettled } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  cifra,
  trazarPartir,
  type PasoPartir,
} from "@lib/study/escenas/busqueda";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

const CODIGO: { texto: string; fases?: readonly PasoPartir["fase"][] }[] = [
  { texto: "función binaria(a, x):" },
  { texto: "    lo ← 0" },
  { texto: "    hi ← longitud(a) − 1" },
  { texto: "    mientras lo ≤ hi:", fases: ["parte", "ultima"] },
  { texto: "        mid ← lo + (hi − lo) / 2", fases: ["parte", "ultima"] },
  { texto: "        si a[mid] = x: devolver mid", fases: ["parte", "ultima"] },
  { texto: "        si a[mid] < x: lo ← mid + 1", fases: ["parte", "ultima"] },
  { texto: "        si no: hi ← mid − 1", fases: ["parte", "ultima"] },
  { texto: "    devolver nada", fases: ["ultima"] },
];

export type Capitulo = "partir" | "precio";

const ALTO = 280;
const ETIQUETA = 76;

function Tramo(props: {
  y: () => number;
  alto: () => number;
  ancho: () => number;
  desde: () => number;
  x: number;
}) {
  let el: SVGRectElement | undefined;
  onSettled(() => {
    if (!el || reducido()) return;
    gsap.fromTo(
      el,
      { attr: { width: props.desde() } },
      { attr: { width: props.ancho() }, duration: 0.45, ease: "power2.inOut" },
    );
  });
  return (
    <rect
      ref={el}
      x={props.x}
      y={props.y()}
      height={props.alto()}
      width={props.ancho()}
      rx="4"
      class="fill-gold/40 stroke-gold"
      stroke-width="1"
    />
  );
}

export default function EscenaPartir(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const trazar = (n: number) => {
    const pasos = trazarPartir(n);
    return props.capitulo === "precio" ? pasos.slice(-1) : pasos.slice(0, -1);
  };
  const r = usarPasos(
    () => raiz,
    () => trazar(300),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const util = () => lienzo() - ETIQUETA - 8;
  const n = () => paso().costos.n;
  const filas = () => Math.ceil(Math.log2(n() + 1));
  const fila = () => Math.min(28, (ALTO - 4) / filas());
  const largo = (v: number) => Math.max(2, (util() * v) / n());

  const cierre = () => paso().fase === "ordenar";
  const barras = () => [
    { nombre: "Ordenar", valor: paso().costos.ordenar },
    { nombre: "Una lineal", valor: paso().costos.lineal },
    { nombre: "Una binaria", valor: paso().costos.binaria },
  ];

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 4,
      max: 100000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(l.valores[0]!));
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={cifra(n())} />
        <Dato
          nombre="Comparaciones"
          valor={String(paso().comparaciones)}
          activa={paso().fase === "parte" || paso().fase === "ultima"}
        />
        <Dato
          nombre="⌊log₂ n⌋ + 1"
          valor={String(Math.floor(Math.log2(n())) + 1)}
        />
      </div>

      <svg
        role="img"
        aria-label={
          cierre()
            ? `Ordenar cuesta ${cifra(paso().costos.ordenar)}, una búsqueda lineal ${cifra(paso().costos.lineal)} y una binaria ${paso().costos.binaria}.`
            : `Quedan ${cifra(paso().restos.at(-1)!)} valores tras ${paso().comparaciones} comparaciones.`
        }
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <Show
          when={!cierre()}
          fallback={
            <For each={barras()}>
              {(b, k) => {
                const tope = () => Math.max(...barras().map((v) => v.valor));
                const w = () =>
                  Math.max(3, ((lienzo() - 8) * b.valor) / tope());
                return (
                  <g>
                    <text
                      y={32 + k() * 88}
                      class="fill-muted-foreground text-[14px]"
                    >
                      {b.nombre}
                    </text>
                    <rect
                      y={42 + k() * 88}
                      height={30}
                      rx="6"
                      width={w()}
                      class={k() === 0 ? "fill-gold" : "fill-foreground/55"}
                    />
                    <text
                      x={w() > 90 ? w() - 8 : w() + 8}
                      y={57 + k() * 88}
                      text-anchor={w() > 90 ? "end" : "start"}
                      dominant-baseline="central"
                      class={[
                        "font-mono text-[15px] font-semibold",
                        k() === 0
                          ? "fill-background"
                          : w() > 90
                            ? "fill-background"
                            : "fill-foreground",
                      ]}
                    >
                      {cifra(b.valor)}
                    </text>
                  </g>
                );
              }}
            </For>
          }
        >
          <For each={paso().restos}>
            {(resto, k) => (
              <g>
                <text
                  x={ETIQUETA - 8}
                  y={k() * fila() + fila() / 2}
                  text-anchor="end"
                  dominant-baseline="central"
                  class="fill-foreground font-mono text-[13px] font-semibold"
                >
                  {cifra(resto)}
                </text>
                <Tramo
                  x={ETIQUETA}
                  y={() => k() * fila() + 2}
                  alto={() => fila() - 4}
                  ancho={() => largo(resto)}
                  desde={() =>
                    largo(k() === 0 ? resto : paso().restos[k() - 1]!)
                  }
                />
              </g>
            )}
          </For>
        </Show>
      </svg>

      <CampoDatos
        etiqueta="Tu n"
        inicial="300"
        accion="Partir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "16", texto: "16" },
          { nombre: "1000", texto: "1000" },
          { nombre: "100 000", texto: "100000" },
        ]}
      />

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
