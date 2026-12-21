/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { trazarRepetidos } from "@lib/study/escenas/costo-total";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

const CODIGO: { texto: string; fases?: readonly string[] }[] = [
  { texto: "función tiene_repetidos(a):" },
  { texto: "    para i desde 0 hasta longitud(a) − 1:" },
  { texto: "        para j desde i + 1 hasta longitud(a) − 1:" },
  { texto: "            si a[i] = a[j]:", fases: ["compara"] },
  { texto: "                devolver verdadero", fases: ["fin-si"] },
  { texto: "    devolver falso", fases: ["fin-no"] },
];

const CELDA_MAX = 76;
const ALTO = 216;
const Y = 76;

export default function EscenaRepetidos() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarRepetidos([4, 8, 1, 9, 2], true),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const n = () => paso().a.length;
  const lienzo = () => ancho() - 40;
  const celda = () => Math.min(CELDA_MAX, lienzo() / n());
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const cx = (k: number) => x0() + (k + 0.5) * celda();
  const alto = () => Math.min(64, celda() - 4);
  const pares = () => (n() * (n() - 1)) / 2;
  const fase = () =>
    paso().fase === "fin"
      ? paso().resultado
        ? "fin-si"
        : "fin-no"
      : paso().fase;

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { largoMin: 2, largoMax: 8 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarRepetidos(l.valores, true));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={String(n())} />
        <Dato
          nombre="Comparaciones"
          valor={String(paso().comparaciones)}
          activa
        />
        <Dato nombre="Pares posibles" valor={String(pares())} />
      </div>

      <svg
        role="img"
        aria-label={`Array ${paso().a.join(", ")}. ${paso().comparaciones} comparaciones.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={paso().i !== undefined && paso().j !== undefined}>
          <path
            d={`M${cx(paso().i!)} ${Y - 4} Q${(cx(paso().i!) + cx(paso().j!)) / 2} ${Y - 72} ${cx(paso().j!)} ${Y - 4}`}
            fill="none"
            stroke-width="2.5"
            class={paso().iguales ? "stroke-gold" : "stroke-muted-foreground"}
          />
        </Show>
        <For each={[...paso().a]}>
          {(v, k) => (
            <g>
              <rect
                x={x0() + k() * celda() + 2}
                y={Y}
                width={celda() - 4}
                height={alto()}
                rx="10"
                stroke-width="1.5"
                data-foco={
                  k() === paso().i || k() === paso().j ? "" : undefined
                }
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={cx(k())}
                y={Y + alto() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[18px] font-semibold"
              >
                {v}
              </text>
            </g>
          )}
        </For>
        <Vuelo x={() => cx(paso().i ?? 0)} y={() => Y + alto() + 16}>
          <path d="M0 -8 L7 4 L-7 4 Z" class="fill-foreground" />
          <text
            y={22}
            text-anchor="middle"
            class="fill-foreground font-mono text-[15px] font-semibold"
          >
            i
          </text>
        </Vuelo>
        <Vuelo x={() => cx(paso().j ?? 1)} y={() => Y + alto() + 16}>
          <path d="M0 -8 L7 4 L-7 4 Z" class="fill-muted-foreground" />
          <text
            y={22}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[15px] font-semibold"
          >
            j
          </text>
        </Vuelo>
      </svg>

      <div class="flex flex-col gap-1">
        <span class="type-caption text-muted-foreground">
          Cada punto es un par de este tamaño
        </span>
        <div class="flex flex-wrap gap-1.5">
          <For each={Array.from({ length: pares() }, (_, k) => k)}>
            {(k) => (
              <span
                class={[
                  "block size-3.5 rounded-full",
                  k < paso().comparaciones ? "bg-gold" : "bg-foreground/10",
                ]}
              />
            )}
          </For>
        </div>
      </div>

      <CampoDatos
        etiqueta="Tu array"
        inicial="4, 8, 1, 9, 2"
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Repetido al principio", texto: "4, 4, 1, 9, 2" },
          { nombre: "Repetido al final", texto: "4, 8, 1, 9, 9" },
          { nombre: "Sin repetidos", texto: "4, 8, 1, 9, 2" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((l) => ({
            texto: l.texto,
            activa: !r.espera() && (l.fases?.includes(fase()) ?? false),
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
