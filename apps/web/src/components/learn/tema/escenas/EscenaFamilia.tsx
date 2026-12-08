/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  P_CHICO,
  leerClaves,
  trazarContar,
  trazarMismas,
  trazarPrueba,
  type Celda,
  type PasoRejilla,
} from "@lib/study/escenas/hashing-universal";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "contar" | "mismas" | "prueba";

const CONTAR = [
  "choques ← 0",
  "para cada función (a, b) de la familia:",
  "    si h(x) = h(y): choques ← choques + 1",
  "devolver choques / total",
];

const PRUEBA = [
  "r ← (a × x + b) mod p",
  "s ← (a × y + b) mod p",
  "h(x) = h(y) si r mod m = s mod m",
  "Prob[ h(x) = h(y) ] ≤ 1 / m",
];

const U = 14;
const LADO = P_CHICO;
const MARGEN_X = 30;
const MARGEN_Y = 34;
const ESCALA_MAX = 1.5;
const PAR_POR_DEFECTO: readonly [number, number] = [0, 16];

function inicial(c: Capitulo): PasoRejilla[] {
  if (c === "contar") return trazarContar(3, 8);
  if (c === "prueba") return trazarPrueba(3, 8);
  return trazarMismas([[3, 8], [5, 10], PAR_POR_DEFECTO]);
}

export default function EscenaFamilia(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const r = usarPasos<PasoRejilla>(
    () => raiz,
    () => inicial(c),
  );
  const ancho = usarAncho(() => raiz);
  const [error, setError] = createSignal("");
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const escala = () =>
    Math.min(ESCALA_MAX, (lienzo() - MARGEN_X - 2) / (LADO * U));
  const cuadro = () => U * escala();
  const lado = () => LADO * cuadro();
  const x0 = () => Math.max(MARGEN_X, (lienzo() - lado()) / 2);
  const alto = () => MARGEN_Y + lado() + 6;
  const enPares = () => paso().vista === "pares";

  const xDe = (q: Celda) => (enPares() ? q.r : q.b) * U;
  const yDe = (q: Celda) => (enPares() ? q.s : q.a - 1) * U;
  const clase = (q: Celda) => {
    const p = paso();
    if (q.a > p.hastaFila) return "fill-transparent stroke-border";
    if (p.franjas && q.choca) return "fill-gold stroke-gold";
    return "fill-foreground/15 stroke-transparent";
  };

  const enviar = (t: string) => {
    const l = leerClaves(t, P_CHICO - 1, 2);
    if (!l.ok) return setError(l.error);
    setError("");
    const [x, y] = l.valores as [number, number];
    r.cargar(
      c === "contar"
        ? trazarContar(x, y)
        : c === "prueba"
          ? trazarPrueba(x, y)
          : trazarMismas([
              [3, 8],
              [5, 10],
              [x, y],
            ]),
    );
  };

  const lineas = () =>
    (c === "prueba" ? PRUEBA : CONTAR).map((texto, k) => ({
      texto,
      activa: !r.espera() && paso().lineas.includes(k),
    }));

  const marcas = [0, 8, 16];
  const foco = () => paso().foco;
  const celdaFoco = () => {
    const f = foco();
    return f && paso().celdas.find((q) => q.a === f.a && q.b === f.b);
  };
  const lit = () =>
    paso().celdas.filter((q) => q.a <= paso().hastaFila && q.choca).length;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={
          enPares()
            ? `Plano de pares r y s. Cada función ocupa una casilla distinta y la diagonal queda vacía. ${lit()} funciones hacen chocar ${paso().x} e ${paso().y}.`
            : `Rejilla de ${paso().celdas.length} funciones, una por cada a y b. ${paso().franjas ? `${lit()} hacen chocar ${paso().x} e ${paso().y}.` : ""}`
        }
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <text
          x={x0() + lado() / 2}
          y={13}
          text-anchor="middle"
          class="fill-muted-foreground text-[13px]"
        >
          {enPares() ? "r, de la primera clave" : "b"}
        </text>
        <text x={2} y={MARGEN_Y + 12} class="fill-muted-foreground text-[13px]">
          {enPares() ? "s" : "a"}
        </text>
        <For keyed={false} each={marcas}>
          {(m) => (
            <text
              x={x0() + (m() + 0.5) * cuadro()}
              y={29}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[11px]"
            >
              {m()}
            </text>
          )}
        </For>
        <Show when={paso().columna !== undefined}>
          <rect
            x={x0() + paso().columna! * cuadro() - 1}
            y={MARGEN_Y - 1}
            width={cuadro() + 2}
            height={lado() + 2}
            rx="4"
            stroke-width="1.5"
            class="fill-gold/10 stroke-gold"
          />
        </Show>
        <g transform={`translate(${x0()} ${MARGEN_Y}) scale(${escala()})`}>
          <Show when={enPares()}>
            <For keyed={false} each={Array.from({ length: LADO })}>
              {(_, k) => (
                <rect
                  x={k * U + 2}
                  y={k * U + 2}
                  width={U - 4}
                  height={U - 4}
                  rx="2"
                  stroke-width="1"
                  stroke-dasharray="2 2"
                  class="fill-transparent stroke-muted-foreground"
                />
              )}
            </For>
          </Show>
          <For keyed={false} each={paso().celdas}>
            {(q) => (
              <Vuelo x={() => xDe(q())} y={() => yDe(q())}>
                <rect
                  width={U - 2}
                  height={U - 2}
                  x="1"
                  y="1"
                  rx="2"
                  stroke-width="1"
                  class={`transition-colors duration-200 ${clase(q())}`}
                />
              </Vuelo>
            )}
          </For>
          <Show when={celdaFoco()}>
            <Vuelo x={() => xDe(celdaFoco()!)} y={() => yDe(celdaFoco()!)}>
              <rect
                width={U}
                height={U}
                rx="3"
                stroke-width="2"
                class="fill-transparent stroke-foreground"
              />
            </Vuelo>
          </Show>
        </g>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        {enPares()
          ? "Cada cuadrito es una función, colocada en su par (r, s). Dorado: hace chocar las claves."
          : "Cada cuadrito es una función de la familia. Dorado: hace chocar las claves."}
      </p>

      <CampoDatos
        etiqueta="Dos claves distintas, de 0 a 16"
        inicial="3, 8"
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "1 y 14", texto: "1, 14" },
          { nombre: "5 y 10", texto: "5, 10" },
          { nombre: "0 y 16", texto: "0, 16" },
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
