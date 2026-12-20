/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  contarBorrar,
  trazarBorrar,
  trazarCompactar,
  type FaseBorrar,
  type FaseCompactar,
} from "@lib/study/escenas/costo-total";
import { BOTON, Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "borrar" | "trampa" | "compactar";

const QUITAR: { texto: string; fases?: readonly FaseBorrar[] }[] = [
  { texto: "función quitar_ceros(a):" },
  { texto: "    mientras a contiene 0:", fases: ["busca"] },
  { texto: "        borrar de a la primera aparición de 0", fases: ["borra"] },
];

const COMPACTAR: { texto: string; fases?: readonly FaseCompactar[] }[] = [
  { texto: "función compactar(a):" },
  { texto: "    escribir_en ← 0", fases: ["inicio"] },
  { texto: "    para cada v en a:", fases: ["mira"] },
  { texto: "        si v ≠ 0:", fases: ["mira"] },
  { texto: "            a[escribir_en] ← v", fases: ["escribe"] },
  { texto: "            escribir_en ← escribir_en + 1", fases: ["escribe"] },
  { texto: "    recortar a a longitud escribir_en", fases: ["recorta"] },
];

const INICIAL = "0, 5, 0, 7, 0, 0, 2";
const EJEMPLOS = [
  { nombre: "Ceros al principio", texto: "0, 0, 0, 0, 3, 8, 1, 6" },
  { nombre: "Ceros al final", texto: "3, 8, 1, 6, 0, 0, 0, 0" },
  { nombre: "Uno solo", texto: "4, 0, 9" },
];

const CELDA_MAX = 72;
const Y_FILA = 34;
const MEDIO_ESCRIBE = 47;

function leer(texto: string) {
  const l = leerNumeros(texto, { min: 0, largoMin: 2, largoMax: 10 });
  if (l.ok && !l.valores.includes(0))
    return { ok: false as const, error: "Pon al menos un 0." };
  return l;
}

const valores = () => {
  const l = leer(INICIAL);
  return l.ok ? l.valores : [];
};

function Borrar(props: { trampa: boolean }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [mezclar, setMezclar] = createSignal(false);
  const trazar = (a: readonly number[]) =>
    trazarBorrar(a, props.trampa ? undefined : 2);
  const r = usarPasos(
    () => raiz,
    () => trazar(valores()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const original = createMemo(() => r.pasos()[0]!.piezas.length);
  const lienzo = () => ancho() - 40;
  const celda = () => Math.min(CELDA_MAX, lienzo() / original());
  const x0 = () => (lienzo() - celda() * original()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const alto = () => Math.min(64, celda() - 4);
  const ALTO = 150;
  const borrando = () => paso().fase === "busca" && !r.espera();

  const costos = () => (mezclar() ? paso().falsos : paso().costos);
  const suma = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(l.valores));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Longitud ahora" valor={String(paso().largo)} />
        <Dato
          nombre="Primer 0 en"
          valor={paso().pos === undefined ? "·" : String(paso().pos)}
        />
        <Dato
          nombre="Movimientos"
          valor={String(suma(paso().costos))}
          activa={paso().fase === "borra" && !mezclar()}
        />
        <Show when={props.trampa}>
          <Dato
            nombre="Con la longitud inicial"
            valor={String(suma(paso().falsos))}
            activa={mezclar()}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Array de longitud ${paso().largo}: ${paso()
          .piezas.map((p) => p.v)
          .join(", ")}. Van ${suma(paso().costos)} movimientos.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={Array.from({ length: original() }, (_, k) => k)}>
          {(k) => (
            <text
              x={xDe(k) + celda() / 2}
              y={22}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[13px]"
            >
              {k}
            </text>
          )}
        </For>
        <For each={paso().piezas}>
          {(p) => {
            const k = () => paso().piezas.indexOf(p);
            return (
              <Vuelo x={() => xDe(Math.max(0, k()))} y={() => Y_FILA}>
                <rect
                  x={2}
                  y={0}
                  width={celda() - 4}
                  height={alto()}
                  rx="10"
                  stroke-width="1.5"
                  data-foco={k() === paso().pos ? "" : undefined}
                  data-elegible={
                    borrando() && k() > (paso().pos ?? Infinity)
                      ? ""
                      : undefined
                  }
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={celda() / 2}
                  y={alto() / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "font-mono text-[18px] font-semibold",
                    p.v === 0 ? "fill-muted-foreground" : "fill-current",
                  ]}
                >
                  {p.v}
                </text>
              </Vuelo>
            );
          }}
        </For>
        <rect
          x={xDe(0) + 2}
          y={Y_FILA + alto() + 12}
          width={Math.max(0, celda() * paso().largo - 4)}
          height={6}
          rx="3"
          class="fill-foreground/40 transition-[width] duration-300"
        />
        <text
          x={xDe(0) + 2}
          y={Y_FILA + alto() + 36}
          class="fill-muted-foreground font-mono text-[13px]"
        >
          longitud {paso().largo}
        </text>
      </svg>

      <div class="flex flex-col gap-1">
        <span class="type-caption text-muted-foreground">
          Valores movidos en cada vuelta
        </span>
        <ol class="m-0 flex min-h-40 list-none items-end gap-2 overflow-hidden p-0 sm:gap-3">
          <For each={costos()}>
            {(c, k) => (
              <li class="flex flex-col items-center gap-1">
                <span class="font-mono text-sm font-semibold">{c}</span>
                <span class="flex flex-col-reverse gap-px">
                  <For each={Array.from({ length: c })}>
                    {() => (
                      <span
                        class={[
                          "block h-2 w-5 rounded-sm sm:w-7",
                          mezclar()
                            ? "bg-destructive/70"
                            : k() === costos().length - 1
                              ? "bg-gold"
                              : "bg-foreground/40",
                        ]}
                      />
                    )}
                  </For>
                </span>
                <span class="type-caption text-muted-foreground">
                  {k() + 1}
                </span>
              </li>
            )}
          </For>
        </ol>
      </div>

      <Show when={props.trampa}>
        <button
          type="button"
          aria-pressed={mezclar() ? "true" : "false"}
          class={`${BOTON} self-start`}
          onClick={() => setMezclar(!mezclar())}
        >
          {mezclar()
            ? "Volver a la longitud de cada momento"
            : "Usar siempre la longitud inicial"}
        </button>
      </Show>

      <CampoDatos
        etiqueta="Tu array, con al menos un 0"
        inicial={INICIAL}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          QUITAR.map((l) => ({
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
        <Show when={mezclar() && suma(paso().costos) !== suma(paso().falsos)}>
          <p class="m-0 type-body font-semibold">
            Da {suma(paso().falsos)} y no {suma(paso().costos)}: mezcla la
            longitud de la vuelta 1 con la posición de otra vuelta.
          </p>
        </Show>
      </Lateral>
    </div>
  );
}

function Compactar() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarCompactar(valores(), true),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const n = () => r.pasos()[0]!.celdas.length;
  const lienzo = () => ancho() - 40;
  const celda = () => Math.min(CELDA_MAX, lienzo() / n());
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const alto = () => Math.min(64, celda() - 4);
  const Y = 60;
  const ALTO = 200;
  const original = () => r.pasos()[0]!.celdas;
  const xEscribe = () => xDe(Math.min(paso().escribe, n() - 1)) + celda() / 2;
  const nombreEscribe = () =>
    Math.min(lienzo() - MEDIO_ESCRIBE, Math.max(MEDIO_ESCRIBE, xEscribe())) -
    xEscribe();
  const viaja = () => {
    const f = paso().fase;
    if (f !== "mira" && f !== "escribe") return undefined;
    const v = original()[paso().lee];
    return v === 0 ? undefined : v;
  };

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarCompactar(l.valores, true));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="lee en" valor={String(Math.min(paso().lee, n() - 1))} />
        <Dato nombre="escribir_en" valor={String(paso().escribe)} />
        <Dato
          nombre="Escrituras"
          valor={String(paso().escrituras)}
          activa={paso().fase === "escribe"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Array ${paso().celdas.join(", ")}. Van ${paso().escrituras} escrituras.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={paso().celdas}>
          {(v, k) => (
            <g>
              <rect
                x={xDe(k) + 2}
                y={Y}
                width={celda() - 4}
                height={alto()}
                rx="10"
                stroke-width="1.5"
                data-foco={
                  paso().fase === "escribe" && k === paso().escribe - 1
                    ? ""
                    : undefined
                }
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={xDe(k) + celda() / 2}
                y={Y + alto() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[18px] font-semibold"
              >
                {v()}
              </text>
            </g>
          )}
        </For>
        <Show when={viaja() !== undefined}>
          <Vuelo
            x={() =>
              xDe(
                paso().fase === "escribe"
                  ? paso().escribe - 1
                  : Math.min(paso().lee, n() - 1),
              ) +
              celda() / 2
            }
            y={() => 24}
          >
            <rect
              x={-18}
              y={-16}
              width={36}
              height={32}
              rx="10"
              class="fill-gold"
            />
            <text
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-background font-mono text-[16px] font-semibold"
            >
              {viaja()}
            </text>
          </Vuelo>
        </Show>
        <Vuelo
          x={() => xDe(Math.min(paso().lee, n() - 1)) + celda() / 2}
          y={() => Y + alto() + 14}
        >
          <path d="M0 -8 L7 4 L-7 4 Z" class="fill-foreground" />
          <text
            y={22}
            text-anchor="middle"
            class="fill-foreground font-mono text-[14px] font-semibold"
          >
            lee
          </text>
        </Vuelo>
        <Vuelo x={xEscribe} y={() => Y + alto() + 50}>
          <path d="M0 -8 L7 4 L-7 4 Z" class="fill-muted-foreground" />
          <text
            x={nombreEscribe()}
            y={22}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[14px] font-semibold"
          >
            escribir_en
          </text>
        </Vuelo>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Con este array, quitar_ceros hace {contarBorrar(original())}{" "}
        movimientos.
      </p>

      <CampoDatos
        etiqueta="Tu array, con al menos un 0"
        inicial={INICIAL}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          COMPACTAR.map((l) => ({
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

export default function EscenaCeros(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo === "compactar"}
      fallback={<Borrar trampa={props.capitulo === "trampa"} />}
    >
      <Compactar />
    </Show>
  );
}
