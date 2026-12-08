/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { cifra, trazarAmortiza } from "@lib/study/escenas/costo-total";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

const CODIGO = [
  "función agregar(a, v):",
  "    si a está lleno:",
  "        pedir el doble de espacio",
  "        copiar todos los valores",
  "    escribir v al final",
];

const ALTO_BARRAS = 170;
const ALTO_CASILLAS = 26;

export default function EscenaAmortiza() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarAmortiza(32),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const tope = () => r.pasos().at(-1)!;
  const casilla = () => Math.min(40, lienzo() / Math.max(8, paso().capacidad));
  const columna = () => Math.min(36, lienzo() / tope().n);
  const unidad = () => (ALTO_BARRAS - 22) / tope().mayor;
  const Y_BASE = ALTO_CASILLAS + 24 + ALTO_BARRAS;

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: 64,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarAmortiza(l.valores[0]!));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Agregados" valor={String(paso().n)} />
        <Dato nombre="Capacidad" valor={String(paso().capacidad)} />
        <Dato nombre="Suma de costos" valor={cifra(paso().total)} activa />
        <Dato nombre="n × la más cara" valor={cifra(paso().n * paso().mayor)} />
      </div>

      <svg
        role="img"
        aria-label={`${paso().n} valores en capacidad ${paso().capacidad}. Las inserciones suman ${paso().total}; la más cara costó ${paso().mayor}.`}
        viewBox={`0 0 ${lienzo()} ${Y_BASE + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={Array.from({ length: paso().capacidad })}>
          {(_, k) => (
            <rect
              x={k * casilla() + 1}
              y={2}
              width={Math.max(1, casilla() - 2)}
              height={ALTO_CASILLAS}
              rx="4"
              class={k < paso().n ? "fill-foreground/50" : "fill-foreground/5"}
            />
          )}
        </For>
        <For keyed={false} each={paso().costos}>
          {(c, k) => {
            const ultima = () => paso().copio && k === paso().costos.length - 1;
            return (
              <rect
                x={k * columna() + 1}
                y={Y_BASE - c() * unidad()}
                width={Math.max(1.5, columna() - 2)}
                height={c() * unidad()}
                rx="2"
                class={ultima() ? "fill-gold" : "fill-foreground/40"}
              />
            );
          }}
        </For>
        <Show when={paso().copio}>
          <text
            x={Math.min(
              (paso().costos.length - 0.5) * columna(),
              lienzo() - 20,
            )}
            y={Y_BASE - paso().mayor * unidad() - 6}
            text-anchor="middle"
            class="fill-current font-mono text-[14px] font-semibold"
          >
            {paso().costos.at(-1)}
          </text>
        </Show>
        <line
          x1={0}
          y1={Y_BASE}
          x2={lienzo()}
          y2={Y_BASE}
          stroke-width="1"
          class="stroke-border"
        />
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Arriba, el espacio del array. Abajo, una barra por inserción: su altura
        es lo que costó.
      </p>

      <CampoDatos
        etiqueta="Cuántas inserciones, hasta 64"
        inicial="32"
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        modo="numeric"
        ejemplos={[
          { nombre: "17", texto: "17" },
          { nombre: "64", texto: "64" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((texto) => ({
            texto,
            activa:
              !r.espera() &&
              (paso().copio
                ? /doble|copiar/.test(texto)
                : texto.includes("escribir")),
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
