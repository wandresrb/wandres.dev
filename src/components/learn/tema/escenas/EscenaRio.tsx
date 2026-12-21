/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import {
  CAPACIDAD,
  leerFlujo,
  trazarRio,
  type FaseRio,
  type ModoRio,
} from "@lib/study/escenas/streaming";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { ALTO_CINTA, Cinta, PUERTA_Y, Puntos } from "./streaming-partes";

export type Capitulo = ModoRio;

const INICIAL: Record<Capitulo, string> = {
  exacto: "12, 7, 31, 7, 9, 44, 12, 58, 23, 7, 66, 31",
  olvidar: "12, 7, 31, 9, 44, 58, 23, 12, 66, 7, 12, 31",
  resumen: "12, 7, 31, 7, 9, 44, 12, 58, 23, 7, 66, 31",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  exacto: [
    { nombre: "Muchos repetidos", texto: "5, 5, 8, 5, 8, 8, 5, 3, 5, 8, 3, 5" },
    {
      nombre: "Todos distintos",
      texto: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14",
    },
  ],
  olvidar: [
    { nombre: "Nada vuelve", texto: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10" },
    {
      nombre: "Todos vuelven",
      texto: "1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5, 6, 7",
    },
  ],
  resumen: [
    { nombre: "Sin choques", texto: "6, 6, 6, 1, 1, 2" },
    { nombre: "Todos chocan", texto: "6, 12, 18, 24, 30, 36, 6" },
  ],
};

const CODIGO: Record<
  Capitulo,
  { texto: string; fases?: readonly FaseRio[] }[]
> = {
  exacto: [
    { texto: "para cada x del flujo:", fases: ["mira"] },
    { texto: "    si x está en memoria:", fases: ["mira"] },
    { texto: "        seguir", fases: ["repetido"] },
    { texto: "    si memoria está llena:", fases: ["mira"] },
    { texto: "        no cabe", fases: ["no-cabe"] },
    { texto: "    guardar x en memoria", fases: ["guarda"] },
    { texto: "devolver cuántos hay en memoria", fases: ["fin"] },
  ],
  olvidar: [
    { texto: "para cada x del flujo:", fases: ["mira"] },
    { texto: "    si x está en memoria:", fases: ["mira"] },
    { texto: "        seguir" },
    { texto: "    distintos ← distintos + 1", fases: ["guarda", "olvida"] },
    { texto: "    si memoria está llena:", fases: ["mira"] },
    { texto: "        borrar el más viejo", fases: ["olvida"] },
    { texto: "    guardar x en memoria", fases: ["guarda", "olvida"] },
    { texto: "devolver distintos", fases: ["fin"] },
  ],
  resumen: [
    { texto: "para cada x del flujo:", fases: ["mira"] },
    { texto: "    c ← x mod 6", fases: ["mira", "suma"] },
    { texto: "    memoria[c] ← memoria[c] + 1", fases: ["suma"] },
    { texto: "" },
    { texto: "función consulta(x):" },
    { texto: "    devolver memoria[x mod 6]", fases: ["fin"] },
  ],
};

const SEPARA = 6;
const MARGEN = 8;
const ALTO_CELDA = 48;

export default function EscenaRio(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const modo = props.capitulo;
  const primero = leerFlujo(INICIAL[modo]);
  const r = usarPasos(
    () => raiz,
    () => trazarRio(primero.ok ? primero.valores : [], modo),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const cuenta = (m: readonly (number | null)[]) =>
    m.filter((v) => v !== null).length;

  const celda = createMemo(() =>
    Math.min(
      76,
      (lienzo() - 2 * MARGEN - (CAPACIDAD - 1) * SEPARA) / CAPACIDAD,
    ),
  );
  const x0 = () =>
    (lienzo() - CAPACIDAD * celda() - (CAPACIDAD - 1) * SEPARA) / 2;
  const xDe = (i: number) => x0() + (i % CAPACIDAD) * (celda() + SEPARA);
  const yMemoria = ALTO_CINTA + 38;
  const altoMarco = ALTO_CELDA + 2 * MARGEN + (modo === "resumen" ? 18 : 0);
  const yFuera = yMemoria + altoMarco + 26;
  const filasFuera = createMemo(() =>
    Math.ceil(r.pasos().at(-1)!.fuera.length / CAPACIDAD),
  );
  const yFuerade = (i: number) =>
    yFuera + Math.floor(i / CAPACIDAD) * (ALTO_CELDA + SEPARA);
  const alto = () =>
    yMemoria +
    altoMarco +
    6 +
    (filasFuera() ? 26 + filasFuera() * (ALTO_CELDA + SEPARA) : 0);

  const llena = () => cuenta(paso().memoria) === CAPACIDAD;
  const vistos = () =>
    paso().fase === "mira"
      ? paso().k
      : Math.min(paso().k + 1, paso().flujo.length);

  const rutas = () => {
    const p = paso();
    const de = { x: lienzo() / 2, y: PUERTA_Y };
    if (p.fase === "no-cabe") {
      const i = p.fuera.length - 1;
      return [
        {
          de,
          a: { x: xDe(i) + celda() / 2, y: yFuerade(i) + ALTO_CELDA / 2 },
        },
      ];
    }
    if (p.celda === undefined || p.fase === "fin" || p.fase === "mira")
      return [];
    return [
      {
        de,
        a: {
          x: xDe(p.celda) + celda() / 2,
          y: yMemoria + MARGEN + ALTO_CELDA / 2,
        },
      },
    ];
  };

  const enviar = (texto: string) => {
    const l = leerFlujo(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarRio(l.valores, modo));
  };

  const lineas = () =>
    CODIGO[modo].map((l) => ({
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
        <Dato nombre="Valores vistos" valor={String(vistos())} />
        <Dato
          nombre="Memoria"
          valor={`${cuenta(paso().memoria)} de ${CAPACIDAD}`}
          activa={llena()}
        />
        <Show when={modo === "exacto"}>
          <Dato
            nombre="No caben"
            valor={String(paso().fuera.length)}
            activa={paso().fuera.length > 0}
          />
        </Show>
        <Show when={modo === "olvidar"}>
          <Dato
            nombre="El programa dice"
            valor={String(paso().dichos)}
            activa={paso().dichos !== paso().distintos}
          />
          <Dato nombre="Distintos reales" valor={String(paso().distintos)} />
        </Show>
        <Show when={modo === "resumen"}>
          <Dato
            nombre={
              paso().consulta
                ? `Su casilla dice que ${paso().consulta!.x} apareció`
                : "Lo que guarda"
            }
            valor={paso().consulta?.dice.toString() ?? "cuentas"}
            activa={Boolean(paso().consulta)}
          />
          <Show when={paso().consulta}>
            <Dato nombre="Y fueron" valor={String(paso().consulta!.real)} />
          </Show>
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Flujo de ${paso().flujo.length} valores que pasa una sola vez. Memoria de ${CAPACIDAD} casillas: ${paso()
          .memoria.map((v) => v ?? "vacía")
          .join(
            ", ",
          )}.${paso().fuera.length ? ` No cupieron ${paso().fuera.join(", ")}.` : ""}`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Cinta flujo={() => paso().flujo} k={() => paso().k} lienzo={lienzo} />
        <path
          d={`M${lienzo() / 2} ${ALTO_CINTA - 4} V${yMemoria - 4}`}
          stroke-width="1.5"
          stroke-dasharray="4 4"
          class="stroke-muted-foreground"
        />
        <text
          x={MARGEN}
          y={yMemoria - 10}
          class="fill-muted-foreground text-[13px]"
        >
          Memoria fija
        </text>
        <Show when={llena()}>
          <text
            x={lienzo() - MARGEN}
            y={yMemoria - 10}
            text-anchor="end"
            class="fill-foreground text-[13px] font-semibold"
          >
            llena
          </text>
        </Show>
        <rect
          x={0}
          y={yMemoria}
          width={lienzo()}
          height={altoMarco}
          rx="14"
          fill="none"
          stroke-width="2"
          class={[
            "transition-colors duration-200",
            llena() ? "stroke-foreground" : "stroke-border",
          ]}
        />
        <For keyed={false} each={paso().memoria}>
          {(v, i) => (
            <g>
              <rect
                x={xDe(i)}
                y={yMemoria + MARGEN}
                width={celda()}
                height={ALTO_CELDA}
                rx="9"
                stroke-width="1.5"
                data-foco={paso().celda === i && !r.espera() ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={xDe(i) + celda() / 2}
                y={yMemoria + MARGEN + ALTO_CELDA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[16px] font-semibold"
              >
                {v() ?? ""}
              </text>
              <Show when={modo === "resumen"}>
                <text
                  x={xDe(i) + celda() / 2}
                  y={yMemoria + MARGEN + ALTO_CELDA + 15}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[13px]"
                >
                  {i}
                </text>
              </Show>
            </g>
          )}
        </For>
        <Show when={filasFuera()}>
          <text
            x={MARGEN}
            y={yFuera - 8}
            class="fill-muted-foreground text-[13px]"
          >
            Sin casilla
          </text>
        </Show>
        <For keyed={false} each={paso().fuera}>
          {(v, i) => (
            <g>
              <rect
                x={xDe(i)}
                y={yFuerade(i)}
                width={celda()}
                height={ALTO_CELDA}
                rx="9"
                fill="none"
                stroke-width="1.5"
                stroke-dasharray="4 3"
                class="stroke-destructive"
              />
              <text
                x={xDe(i) + celda() / 2}
                y={yFuerade(i) + ALTO_CELDA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[16px]"
              >
                {v()}
              </text>
            </g>
          )}
        </For>
        <Puntos rutas={rutas} i={r.i} />
      </svg>

      <CampoDatos
        etiqueta="Tu flujo, hasta 16 números de 0 a 99"
        inicial={INICIAL[modo]}
        accion="Soltar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[modo]}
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
