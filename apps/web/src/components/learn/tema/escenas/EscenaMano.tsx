/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  huecosDe,
  trazarMano,
  type PasoMano,
} from "@lib/study/escenas/insercion";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

const CODIGO: { texto: string; fases?: readonly PasoMano["fase"][] }[] = [
  { texto: "mano ← la primera carta", fases: ["reparte"] },
  { texto: "para cada carta que llega:", fases: ["sitio"] },
  { texto: "    buscar su sitio desde la derecha", fases: ["sitio"] },
  { texto: "    correr las cartas mayores", fases: ["entra"] },
  { texto: "    poner la carta en el hueco", fases: ["entra"] },
  { texto: "devolver mano", fases: ["fin"] },
];

const INICIAL = "5, 9, 3, 7, 1";
const CARTA_ANCHO = 62;
const CARTA_ALTO = 86;
const Y_MAZO = 8;
const Y_MANO = 136;
const ALTO = Y_MANO + CARTA_ALTO + 12;

function leer(texto: string) {
  const l = leerNumeros(texto, { min: 1, max: 99, largoMin: 2, largoMax: 7 });
  if (l.ok && new Set(l.valores).size !== l.valores.length)
    return {
      ok: false as const,
      error: "En esta mano cada carta es distinta: quita las repetidas.",
    };
  return l;
}

export default function EscenaMano() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const primero = leer(INICIAL);
  const r = usarPasos(
    () => raiz,
    () => trazarMano(primero.ok ? primero.valores : [5, 9]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const separa = createMemo(() =>
    Math.min(CARTA_ANCHO + 10, lienzo() / (paso().cartas.length + 1)),
  );
  const cartaAncho = () => Math.min(CARTA_ANCHO, separa() - 4);
  const inicio = () => (lienzo() - paso().mano.length * separa()) / 2;
  const xMano = (k: number) =>
    inicio() + k * separa() + (separa() - cartaAncho()) / 2;
  const huecos = createMemo(() => huecosDe(paso().mano));

  const dondeEsta = (c: number) => {
    const p = paso();
    const k = p.mano.indexOf(c);
    if (k >= 0) return { x: xMano(k), y: Y_MANO };
    if (p.nueva === c)
      return { x: (lienzo() - cartaAncho()) / 2, y: Y_MAZO + 16 };
    const resto = p.mazo.indexOf(c);
    return { x: 4 + resto * 3, y: Y_MAZO + resto * 2 };
  };
  const tapada = (c: number) => paso().mazo.includes(c);

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarMano(l.valores));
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
        <Dato nombre="Cartas en la mano" valor={String(paso().mano.length)} />
        <Dato nombre="Quedan por llegar" valor={String(paso().mazo.length)} />
      </div>

      <svg
        role="group"
        aria-label={`Mano: ${paso().mano.join(", ")}.${paso().nueva === undefined ? "" : ` Carta nueva: ${paso().nueva}.`}`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={paso().cartas}>
          {(c) => {
            const pos = () => dondeEsta(c);
            return (
              <Vuelo x={() => pos().x} y={() => pos().y}>
                <rect
                  width={cartaAncho()}
                  height={CARTA_ALTO}
                  rx="10"
                  stroke-width="1.5"
                  data-foco={paso().nueva === c ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show
                  when={!tapada(c)}
                  fallback={
                    <path
                      d={`M${cartaAncho() / 2 - 10} ${CARTA_ALTO / 2} l10 -14 l10 14 l-10 14 Z`}
                      class="fill-muted-foreground/40"
                    />
                  }
                >
                  <text
                    x={cartaAncho() / 2}
                    y={CARTA_ALTO / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[22px] font-semibold"
                  >
                    {c}
                  </text>
                </Show>
              </Vuelo>
            );
          }}
        </For>

        <Show when={r.espera()}>
          <For each={huecos()}>
            {(nombre, g) => {
              const centro = () => inicio() + g() * separa();
              return (
                <g
                  role="button"
                  tabindex="0"
                  aria-label={`Poner la carta ${nombre}`}
                  class="group cursor-pointer outline-none"
                  onClick={() => r.responder(nombre)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" && e.key !== " ") return;
                    e.preventDefault();
                    r.responder(nombre);
                  }}
                >
                  <rect
                    x={centro() - separa() / 2}
                    y={Y_MANO - 8}
                    width={separa()}
                    height={CARTA_ALTO + 16}
                    class="fill-transparent"
                  />
                  <rect
                    x={centro() - 2}
                    y={Y_MANO - 6}
                    width={4}
                    height={CARTA_ALTO + 12}
                    rx="2"
                    class="fill-gold/40 transition-colors group-hover:fill-gold group-focus-visible:fill-gold"
                  />
                </g>
              );
            }}
          </For>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Toca una de las líneas de la mano, o elige su sitio al lado.
      </p>

      <CampoDatos
        etiqueta="Tus cartas, en el orden en que llegan"
        inicial={INICIAL}
        accion="Repartir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Llegan en orden", texto: "2, 4, 6, 8" },
          { nombre: "Llegan al revés", texto: "8, 6, 4, 2" },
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
