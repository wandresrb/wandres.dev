/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  binario,
  leerBits,
  trazarIncremento,
  trazarMonedas,
  trazarSerie,
  unos,
  type Bits,
  type FaseUno,
  type Moneda,
  type PasoMonedas,
  type PasoSerie,
  type PasoUno,
} from "@lib/study/escenas/potencial";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import {
  ALTO_FILA,
  FilaCeldas,
  MONEDA_Y,
  celdasDeBits,
  geoFila,
} from "./potencial-partes";

export type Capitulo = "uno" | "serie" | "monedas";

const CODIGO: { texto: string; fases?: readonly FaseUno[] }[] = [
  { texto: "función incrementar(bits):" },
  { texto: "    i ← 0", fases: ["inicio"] },
  { texto: "    mientras bits[i] = 1:", fases: ["mira"] },
  { texto: "        bits[i] ← 0", fases: ["limpia"] },
  { texto: "        i ← i + 1", fases: ["limpia"] },
  { texto: "    bits[i] ← 1", fases: ["pone"] },
];

const pasoInicial = (l: ReturnType<typeof leerBits>): Bits =>
  l.ok ? l.bits : [];

function Uno() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoUno>(
    () => raiz,
    () => trazarIncremento(pasoInicial(leerBits("0101")), true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;
  const k = () => paso().bits.length;
  const mirando = () =>
    paso().fase === "mira" ||
    paso().fase === "limpia" ||
    paso().fase === "pone";
  const geo = () => geoFila(k(), lienzo());
  const xPuntero = () => geo().x(k() - 1 - paso().i) + geo().w / 2;

  const enviar = (texto: string) => {
    const l = leerBits(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarIncremento(l.bits));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="i" valor={String(paso().i)} activa={mirando()} />
        <Dato
          nombre="Bits cambiados"
          valor={String(paso().cambiados.length)}
          activa={paso().fase === "fin"}
        />
      </div>
      <svg
        role="img"
        aria-label={`El contador vale ${binario(paso().bits)}. i está en el bit ${paso().i}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_FILA + 24}`}
        class="h-auto w-full text-foreground"
      >
        <FilaCeldas
          celdas={() =>
            celdasDeBits(paso().bits, false, mirando() ? [paso().i] : [])
          }
          lienzo={lienzo}
        />
        <Vuelo x={xPuntero} y={() => ALTO_FILA + 12}>
          <path d="M0 -8 L7 4 L-7 4 Z" class="fill-gold" />
        </Vuelo>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        El número sobre cada casilla es su posición. El triángulo es i.
      </p>
      <CampoDatos
        etiqueta="Tu contador, en bits"
        inicial="0101"
        accion="Incrementar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "0100", texto: "0100" },
          { nombre: "1011", texto: "1011" },
          { nombre: "0011", texto: "0011" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((l) => ({
            texto: l.texto,
            activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
          }))
        }
      >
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

const GUTTER = 48;
const FILA_REJILLA = 20;

function Serie() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoSerie>(
    () => raiz,
    () => trazarSerie(8, true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;
  const y0 = ALTO_FILA + 14;
  const s = () => Math.min(30, (lienzo() - GUTTER) / Math.max(8, paso().total));
  const yBit = (b: number) => y0 + (paso().k - 1 - b) * FILA_REJILLA;
  const alto = () => y0 + paso().k * FILA_REJILLA + 4;

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 1, max: 32, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarSerie(l.valores[0]!));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Incremento" valor={String(paso().n)} />
        <Dato
          nombre="Costo real"
          valor={paso().real?.toString() ?? "·"}
          activa={paso().real !== undefined}
        />
        <Dato nombre="Suma de costos" valor={String(paso().suma)} />
        <Dato nombre="n × k" valor={String(paso().n * paso().k)} />
      </div>
      <svg
        role="img"
        aria-label={`El contador vale ${binario(paso().bits)} tras ${paso().n} incrementos, que costaron ${paso().suma}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <FilaCeldas
          celdas={() =>
            celdasDeBits(
              paso().bits,
              false,
              paso().real === undefined
                ? []
                : (paso().columnas[paso().n - 1] ?? []),
            )
          }
          lienzo={lienzo}
        />
        <For each={Array.from({ length: paso().k }, (_, b) => b)}>
          {(b) => (
            <>
              <text
                x={0}
                y={yBit(b) + 14}
                class="fill-muted-foreground font-mono text-[12px]"
              >
                bit {b}
              </text>
              <rect
                x={GUTTER}
                y={yBit(b)}
                width={s() * paso().total}
                height={FILA_REJILLA - 2}
                rx="2"
                class="fill-foreground/5"
              />
            </>
          )}
        </For>
        <For keyed={false} each={paso().columnas}>
          {(c, j) => (
            <For each={[...c()]}>
              {(b) => (
                <rect
                  x={GUTTER + j * s() + 1}
                  y={yBit(b)}
                  width={Math.max(1.5, s() - 2)}
                  height={FILA_REJILLA - 2}
                  rx="2"
                  class={
                    j === paso().n - 1 && paso().real !== undefined
                      ? "fill-gold"
                      : "fill-foreground/40"
                  }
                />
              )}
            </For>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada columna es un incremento y cada casilla llena, un bit que cambió.
      </p>
      <CampoDatos
        etiqueta="Cuántos incrementos, hasta 32"
        inicial="8"
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        modo="numeric"
        ejemplos={[
          { nombre: "16", texto: "16" },
          { nombre: "32", texto: "32" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((l) => ({
            texto: l.texto,
            activa: !r.espera() && paso().real !== undefined && !l.fases,
          }))
        }
      >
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

const Y_BITS = 54;
const Y_BANDEJA = Y_BITS + ALTO_FILA + 16;
const ALTO_MONEDAS = Y_BANDEJA + 44;

function lugarDe(m: Moneda, k: number, lienzo: number) {
  const geo = geoFila(k, lienzo);
  if (m.lugar === "llega") return { x: lienzo / 2 - 13 + m.pos * 26, y: 34 };
  if (m.lugar === "bit")
    return { x: geo.x(k - 1 - m.pos) + geo.w / 2, y: Y_BITS + MONEDA_Y };
  return { x: 80 + m.pos * 24, y: Y_BANDEJA + 22 };
}

function Monedas() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoMonedas>(
    () => raiz,
    () => trazarMonedas(4, true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;
  const k = () => paso().bits.length;
  const porId = createMemo(() => new Map(paso().monedas.map((m) => [m.id, m])));
  const ids = createMemo(() => paso().monedas.map((m) => m.id));
  const guardadas = () =>
    paso().monedas.filter((m) => m.lugar === "bit").length;

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 1, max: 16, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarMonedas(l.valores[0]!));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Incremento" valor={String(paso().n)} />
        <Dato nombre="Bits en 1" valor={String(unos(paso().bits))} />
        <Dato
          nombre="Monedas guardadas"
          valor={String(guardadas())}
          activa={paso().fase === "guarda"}
        />
        <Dato nombre="Gastadas" valor={String(paso().gastadas)} />
      </div>
      <svg
        role="img"
        aria-label={`El contador vale ${binario(paso().bits)} y hay ${guardadas()} monedas guardadas sobre sus bits en 1.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_MONEDAS}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={14} class="fill-muted-foreground font-sans text-[12px]">
          Presupuesto
        </text>
        <FilaCeldas
          celdas={() => celdasDeBits(paso().bits, false)}
          lienzo={lienzo}
          y={Y_BITS}
        />
        <text
          x={0}
          y={Y_BANDEJA + 26}
          class="fill-muted-foreground font-sans text-[12px]"
        >
          Pagado
        </text>
        <line
          x1={0}
          x2={lienzo()}
          y1={Y_BANDEJA}
          y2={Y_BANDEJA}
          stroke-width="1"
          class="stroke-border"
        />
        <For each={ids()}>
          {(id) => {
            const lugar = () => {
              const m = porId().get(id);
              return m ? lugarDe(m, k(), lienzo()) : { x: 0, y: 0 };
            };
            return (
              <Vuelo x={() => lugar().x} y={() => lugar().y}>
                <circle
                  r="9"
                  stroke-width="1.5"
                  class="fill-gold/50 stroke-gold"
                />
              </Vuelo>
            );
          }}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada moneda paga un cambio de bit. Las que están sobre un bit esperan a
        que vuelva a 0.
      </p>
      <CampoDatos
        etiqueta="Cuántos incrementos, hasta 16"
        inicial="4"
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        modo="numeric"
        ejemplos={[
          { nombre: "7", texto: "7" },
          { nombre: "8", texto: "8" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((l) => ({
            texto: l.texto,
            activa:
              !r.espera() &&
              ((paso().fase === "paga" &&
                Boolean(l.fases?.includes("limpia"))) ||
                (paso().fase === "guarda" &&
                  Boolean(l.fases?.includes("pone")))),
          }))
        }
      >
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

export default function EscenaContador(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo === "uno"}
      fallback={
        <Show when={props.capitulo === "serie"} fallback={<Monedas />}>
          <Serie />
        </Show>
      }
    >
      <Uno />
    </Show>
  );
}
