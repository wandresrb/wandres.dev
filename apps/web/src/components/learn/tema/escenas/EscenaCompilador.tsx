/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import { For, Show, createEffect, createSignal, on } from "solid-js";
import {
  GUIONES_TABLERO,
  type Caja,
  type CapituloTablero,
} from "@lib/study/escenas/meson-cpp-con-meson";
import { Lateral, reducido } from "./comun";
import { Opciones, Relato, usarAngosto, usarGuion } from "./meson-comun";

interface Medidas {
  ancho: number;
  cabecera: number;
  letra: number;
  titulo: number;
  nota: number;
  porLetra: number;
  hueco: number;
  relleno: number;
  clases: { cabecera: string; titulo: string; letra: string; nota: string };
}

const NORMAL: Medidas = {
  ancho: 760,
  cabecera: 64,
  letra: 19,
  titulo: 20,
  nota: 17,
  porLetra: 11.4,
  hueco: 14,
  relleno: 18,
  clases: {
    cabecera: "text-[22px]",
    titulo: "text-[20px]",
    letra: "text-[19px]",
    nota: "text-[17px]",
  },
};

const CHICO: Medidas = {
  ancho: 340,
  cabecera: 40,
  letra: 13,
  titulo: 13,
  nota: 12,
  porLetra: 7.8,
  hueco: 8,
  relleno: 10,
  clases: {
    cabecera: "text-[15px]",
    titulo: "text-[13px]",
    letra: "text-[13px]",
    nota: "text-[12px]",
  },
};

function partir(texto: string, caben: number): string[] {
  if (texto.length <= caben) return [texto];
  const palabras = texto.split(" ");
  const lineas: string[] = [""];
  for (const p of palabras) {
    const actual = lineas.at(-1)!;
    if (actual && (actual + " " + p).length > caben) lineas.push(p);
    else lineas[lineas.length - 1] = actual ? `${actual} ${p}` : p;
  }
  if (lineas.length <= 2) return lineas;
  return [
    lineas[0]!,
    `${lineas
      .slice(1)
      .join(" ")
      .slice(0, caben - 1)}…`,
  ];
}

function Tablero(props: {
  cabecera: () => string;
  cajas: () => readonly Caja[];
  angosto: () => boolean;
  etiqueta: () => string;
}) {
  const m = () => (props.angosto() ? CHICO : NORMAL);
  const columnas = () => (props.angosto() || props.cajas().length <= 3 ? 1 : 2);
  const filas = () => Math.ceil(props.cajas().length / columnas());
  const anchoCaja = () =>
    (m().ancho - 2 - (columnas() - 1) * m().hueco) / columnas();
  const caben = () =>
    Math.floor((anchoCaja() - 2 * m().relleno) / m().porLetra);
  const altoCaja = () => {
    if (props.angosto()) return 92;
    const libre = 646 - m().cabecera - (filas() - 1) * m().hueco;
    return Math.min(170, libre / filas());
  };
  const alto = () =>
    props.angosto()
      ? m().cabecera + filas() * altoCaja() + (filas() - 1) * m().hueco + 2
      : 646;
  const y0 = () => {
    const usado = filas() * altoCaja() + (filas() - 1) * m().hueco;
    return m().cabecera + (alto() - m().cabecera - usado) / 2;
  };
  const sitio = (k: number) => ({
    x: 1 + (k % columnas()) * (anchoCaja() + m().hueco),
    y: y0() + Math.floor(k / columnas()) * (altoCaja() + m().hueco),
  });

  let dibujo: SVGSVGElement | undefined;
  createEffect(
    on(
      () => props.cajas().map((c) => `${c.valor}|${c.estado}`),
      (ahora, antes) => {
        if (!antes || !dibujo || reducido()) return;
        const cambiadas = [...dibujo.querySelectorAll(".cpp-caja")].filter(
          (_, k) => ahora[k] !== antes[k],
        );
        if (cambiadas.length)
          gsap.fromTo(
            cambiadas,
            { opacity: 0.35, y: 8 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: "power2.out",
              stagger: 0.05,
              clearProps: "transform,opacity",
            },
          );
      },
    ),
  );

  return (
    <svg
      ref={dibujo}
      role="img"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${m().ancho} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <text
        x={m().ancho / 2}
        y={m().cabecera / 2 - 4}
        text-anchor="middle"
        dominant-baseline="central"
        class={`fill-current font-mono font-semibold ${m().clases.cabecera}`}
      >
        {props.cabecera()}
      </text>
      <For each={props.cajas()}>
        {(c, k) => {
          const lineas = () => partir(c.valor, caben());
          const centro = () => sitio(k()).y + altoCaja() / 2;
          const bloque = () =>
            m().titulo * 1.5 +
            lineas().length * m().letra * 1.35 +
            (c.nota ? m().nota * 1.5 : 0);
          const arriba = () => centro() - bloque() / 2;
          return (
            <g
              class="cpp-caja"
              data-estado={c.estado}
              data-grupo={c.grupo === undefined ? undefined : c.grupo % 2}
            >
              <rect
                class="cpp-fondo"
                x={sitio(k()).x}
                y={sitio(k()).y}
                width={anchoCaja()}
                height={altoCaja()}
                rx="14"
              />
              <text
                x={sitio(k()).x + m().relleno}
                y={arriba() + m().titulo * 0.75}
                dominant-baseline="central"
                class={`fill-current font-semibold ${m().clases.titulo}`}
              >
                {c.titulo}
              </text>
              <For each={lineas()}>
                {(l, n) => (
                  <text
                    x={sitio(k()).x + m().relleno}
                    y={
                      arriba() +
                      m().titulo * 1.5 +
                      m().letra * 0.7 +
                      n() * m().letra * 1.35
                    }
                    dominant-baseline="central"
                    class={`fill-current font-mono ${m().clases.letra}`}
                  >
                    {l}
                  </text>
                )}
              </For>
              <Show when={c.nota}>
                <text
                  x={sitio(k()).x + m().relleno}
                  y={
                    arriba() +
                    m().titulo * 1.5 +
                    lineas().length * m().letra * 1.35 +
                    m().nota * 0.8
                  }
                  dominant-baseline="central"
                  class={`cpp-nota ${m().clases.nota}`}
                >
                  {c.nota}
                </text>
              </Show>
            </g>
          );
        }}
      </For>
    </svg>
  );
}

const ESTADOS: Readonly<Record<Caja["estado"], string>> = {
  neutro: "",
  bien: "bien",
  aviso: "con aviso",
  mal: "falla",
  apagado: "apagado",
};

export default function EscenaCompilador(props: { capitulo: CapituloTablero }) {
  const [pasos] = createSignal(GUIONES_TABLERO[props.capitulo]());
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos,
    alMoverse: () => setAviso(""),
  });
  const elegir = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const etiqueta = () =>
    `${paso().cabecera}. ` +
    paso()
      .cajas.map((c) =>
        [c.titulo, c.valor, c.nota, ESTADOS[c.estado]]
          .filter(Boolean)
          .join(": "),
      )
      .join(". ");
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <Tablero
        cabecera={() => paso().cabecera}
        cajas={() => paso().cajas}
        angosto={angosto}
        etiqueta={etiqueta}
      />
      <p class="m-0 type-caption text-muted-foreground">{paso().rotulo}</p>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          paso().codigo.map((texto, k) => ({
            texto,
            activa: paso().lineas.includes(k),
          }))
        }
      >
        <Relato
          texto={() => `${paso().texto} ${espera()?.pregunta ?? ""}`.trim()}
          aviso={aviso}
          alReiniciar={reiniciar}
        >
          <Show when={espera()} keyed>
            {(p) => (
              <Opciones
                etiqueta={p.pregunta}
                opciones={p.opciones}
                elegida={() => undefined}
                alElegir={elegir}
              />
            )}
          </Show>
        </Relato>
      </Lateral>
    </div>
  );
}
