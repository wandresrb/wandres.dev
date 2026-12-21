/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  NOMBRE_REP,
  trazarDistintos,
  type Representacion,
} from "@lib/study/escenas/costo-total";
import { Lateral } from "./comun";
import { Elegir } from "./costo-comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

const CODIGO = [
  "función distintos(a):",
  "    vistos ← conjunto vacío",
  "    para cada x en a:",
  "        si no vistos.contiene(x):",
  "            vistos.agregar(x)",
  "    devolver tamaño de vistos",
];

const REPS: { id: Representacion; nombre: string }[] = (
  ["array", "hash", "arbol"] as const
).map((id) => ({ id, nombre: NOMBRE_REP[id] }));

const INICIAL = "4, 8, 1, 9, 2, 4, 8";
const FICHA_ALTO = 32;
const Y_TOPE = 74;
const ALTO = 300;

const leer = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 999, largoMin: 2, largoMax: 8 });

export default function EscenaDistintos() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [rep, setRep] = createSignal<Representacion>("array");
  const [a, setA] = createSignal<readonly number[]>([4, 8, 1, 9, 2, 4, 8]);
  const trazar = () => trazarDistintos(a(), rep(), 3);
  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const entrada = () => Math.min(56, lienzo() / paso().a.length);
  const x0 = () => (lienzo() - entrada() * paso().a.length) / 2;
  const ficha = () => Math.min(48, lienzo() / 8 - 4);

  const lugares = createMemo(() => {
    const v = paso().vistos;
    const m = new Map<number, { x: number; y: number }>();
    if (paso().rep === "array") {
      const paso_x = lienzo() / 8;
      v.lista.forEach((x, k) =>
        m.set(x, { x: k * paso_x + 2, y: Y_TOPE + 40 }),
      );
    } else if (paso().rep === "hash") {
      const c = lienzo() / v.cubetas.length;
      v.cubetas.forEach((cadena, b) =>
        cadena.forEach((x, k) =>
          m.set(x, {
            x: c * b + (c - ficha()) / 2,
            y: Y_TOPE + 42 + k * (FICHA_ALTO + 4),
          }),
        ),
      );
    } else {
      const c = lienzo() / Math.max(1, v.nodos.length);
      for (const n of v.nodos)
        m.set(n.v, {
          x: c * (n.orden + 0.5) - ficha() / 2,
          y: Y_TOPE + 8 + n.nivel * 50,
        });
    }
    return m;
  });
  const valores = () => [...lugares().keys()];
  const centro = (v: number) => {
    const p = lugares().get(v)!;
    return { x: p.x + ficha() / 2, y: p.y + FICHA_ALTO / 2 };
  };

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
    flush();
    r.cargar(trazar());
  };
  const x = () => paso().a[paso().k];

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Elegir
        etiqueta="Cómo se guarda vistos"
        opciones={REPS}
        actual={rep}
        alElegir={(id) => {
          setRep(id);
          flush();
          r.cargar(trazar());
        }}
      />

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="x" valor={x()?.toString() ?? "·"} />
        <Dato
          nombre="Este contiene miró"
          valor={String(paso().mirados.length)}
        />
        <Dato
          nombre="Comparaciones"
          valor={String(paso().comparaciones)}
          activa
        />
      </div>

      <svg
        role="img"
        aria-label={`${NOMBRE_REP[paso().rep]} con ${valores().length} valores. Van ${paso().comparaciones} comparaciones.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={[...paso().a]}>
          {(v, k) => (
            <g>
              <rect
                x={x0() + k() * entrada() + 2}
                y={4}
                width={entrada() - 4}
                height={40}
                rx="10"
                stroke-width="1.5"
                data-foco={k() === paso().k ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={x0() + (k() + 0.5) * entrada()}
                y={24}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[15px] font-semibold"
              >
                {v}
              </text>
            </g>
          )}
        </For>
        <text x={0} y={66} class="fill-muted-foreground font-mono text-[13px]">
          vistos
        </text>

        <Show when={paso().rep === "array"}>
          <For each={[0, 1, 2, 3, 4, 5, 6, 7]}>
            {(k) => (
              <rect
                x={(k * lienzo()) / 8 + 2}
                y={Y_TOPE + 40}
                width={ficha()}
                height={FICHA_ALTO}
                rx="8"
                class="fill-foreground/5"
              />
            )}
          </For>
        </Show>
        <Show when={paso().rep === "hash"}>
          <For each={paso().vistos.cubetas.map((_, b) => b)}>
            {(b) => {
              const c = () => lienzo() / paso().vistos.cubetas.length;
              return (
                <g>
                  <rect
                    x={c() * b + 2}
                    y={Y_TOPE + 2}
                    width={c() - 4}
                    height={ALTO - Y_TOPE - 6}
                    rx="8"
                    class="fill-foreground/5"
                  />
                  <text
                    x={c() * (b + 0.5)}
                    y={Y_TOPE + 22}
                    text-anchor="middle"
                    class="fill-muted-foreground font-mono text-[13px]"
                  >
                    {b}
                  </text>
                </g>
              );
            }}
          </For>
        </Show>
        <Show when={paso().rep === "arbol"}>
          <For each={paso().vistos.nodos.filter((n) => n.padre !== undefined)}>
            {(n) => (
              <line
                x1={centro(n.v).x}
                y1={centro(n.v).y}
                x2={centro(n.padre!).x}
                y2={centro(n.padre!).y}
                stroke-width="1.5"
                class="stroke-muted-foreground"
              />
            )}
          </For>
        </Show>

        <For each={valores()}>
          {(v) => (
            <Vuelo
              x={() => lugares().get(v)?.x ?? 0}
              y={() => lugares().get(v)?.y ?? 0}
            >
              <rect
                width={ficha()}
                height={FICHA_ALTO}
                rx="8"
                stroke-width="1.5"
                data-foco={paso().mirados.includes(v) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={ficha() / 2}
                y={FICHA_ALTO / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[14px] font-semibold"
              >
                {v}
              </text>
            </Vuelo>
          )}
        </For>
      </svg>

      <Show when={paso().totales} keyed>
        {(t) => (
          <div class="flex flex-wrap items-stretch gap-2">
            <For each={REPS}>
              {(o) => (
                <Dato
                  nombre={o.nombre}
                  valor={String(t[o.id])}
                  activa={o.id === paso().rep}
                />
              )}
            </For>
          </div>
        )}
      </Show>

      <CampoDatos
        etiqueta="Tu array, hasta 8 valores"
        inicial={INICIAL}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5, 6, 7, 8" },
          { nombre: "Todos iguales", texto: "5, 5, 5, 5, 5, 5" },
          {
            nombre: "Todos a la misma cubeta",
            texto: "16, 32, 48, 64, 80, 96, 112, 128",
          },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((texto) => ({
            texto,
            activa:
              !r.espera() &&
              ((paso().fase === "contiene" && texto.includes("contiene")) ||
                (paso().fase === "agrega" && texto.includes("agregar")) ||
                (paso().fase === "fin" && texto.includes("devolver"))),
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
