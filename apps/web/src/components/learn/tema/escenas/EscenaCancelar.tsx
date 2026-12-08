/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  cifra,
  fiDeIndice,
  trazarSuma,
  type PasoSuma,
} from "@lib/study/escenas/potencial";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

const CODIGO = [
  "amortizado = real + Φ(después) − Φ(antes)",
  "suma de amortizados = suma de reales + Φ(final) − Φ(inicial)",
  "suma de reales = suma de amortizados − Φ(final) + Φ(inicial)",
];

const CODIGO_FASE: Record<PasoSuma["fase"], number> = {
  escribe: 0,
  cancela: 0,
  resto: 1,
  suma: 1,
  despeja: 2,
};

const FILA = 30;
const Y0 = 28;
const FICHA_W = 62;
const FICHA_H = 24;

export default function EscenaCancelar() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoSuma>(
    () => raiz,
    () => trazarSuma(8, true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;
  const canceladas = () =>
    r.espera() ? Math.min(2, paso().asientos.length - 1) : paso().canceladas;
  const n = () => paso().asientos.length;
  const alto = () => Y0 + (n() + 1) * FILA + 10;
  const col = (k: number) => {
    const w = lienzo() / 4;
    return w * k + w / 2;
  };
  const yFila = (k: number) => Y0 + k * FILA;
  const sobrevive = () => !r.espera() && canceladas() === n() - 1;
  const conSuma = () => paso().fase === "suma" || paso().fase === "despeja";

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 2, max: 10, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarSuma(l.valores[0]!));
  };

  const Ficha = (p: {
    x: number;
    y: number;
    texto: string;
    ida?: boolean;
    foco?: boolean;
  }) => (
    <g class={`transition-opacity duration-300 ${p.ida ? "opacity-30" : ""}`}>
      <rect
        x={p.x - FICHA_W / 2}
        y={p.y}
        width={FICHA_W}
        height={FICHA_H}
        rx="6"
        stroke-width="1.5"
        data-foco={p.foco ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={p.x}
        y={p.y + FICHA_H / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={`fill-current font-mono text-[12px] font-semibold ${p.ida ? "line-through" : ""}`}
      >
        {p.texto}
      </text>
    </g>
  );

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Suma de amortizados"
          valor={cifra(paso().balance.amortizados)}
        />
        <Dato
          nombre="Suma de reales"
          valor={cifra(paso().balance.reales)}
          activa={paso().fase === "despeja"}
        />
        <Dato
          nombre="Parejas anuladas"
          valor={`${canceladas()} de ${n() - 1}`}
          activa={paso().fase === "cancela"}
        />
      </div>

      <svg
        role="img"
        aria-label={`${n()} filas de amortizado. ${canceladas()} parejas de Φ anuladas.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={["amort.", "real", "+ Φ", "− Φ"]}>
          {(t, k) => (
            <text
              x={col(k)}
              y={14}
              text-anchor="middle"
              class="fill-muted-foreground font-sans text-[12px]"
            >
              {t()}
            </text>
          )}
        </For>
        <For keyed={false} each={paso().asientos}>
          {(a, k) => (
            <>
              <text
                x={col(0)}
                y={yFila(k) + FICHA_H / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[14px] font-semibold"
              >
                {cifra(a().amortizado)}
              </text>
              <text
                x={col(1)}
                y={yFila(k) + FICHA_H / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[14px]"
              >
                {cifra(a().real)}
              </text>
              <Ficha
                x={col(2)}
                y={yFila(k)}
                texto={`${fiDeIndice(k + 1)} = ${cifra(a().fi)}`}
                ida={k < canceladas()}
                foco={sobrevive() && k === n() - 1}
              />
              <Ficha
                x={col(3)}
                y={yFila(k)}
                texto={`${fiDeIndice(k)} = ${cifra(a().fiAntes)}`}
                ida={k > 0 && k <= canceladas()}
                foco={sobrevive() && k === 0}
              />
              <Show when={k < canceladas()}>
                <line
                  x1={col(2) + FICHA_W / 2}
                  y1={yFila(k) + FICHA_H / 2}
                  x2={col(3) - FICHA_W / 2}
                  y2={yFila(k + 1) + FICHA_H / 2}
                  stroke-width="2"
                  class={
                    k === canceladas() - 1 && paso().fase === "cancela"
                      ? "stroke-gold"
                      : "stroke-foreground/30"
                  }
                />
              </Show>
            </>
          )}
        </For>
        <Show when={conSuma()}>
          <line
            x1={0}
            x2={lienzo()}
            y1={yFila(n()) - 3}
            y2={yFila(n()) - 3}
            stroke-width="1"
            class="stroke-border"
          />
          <text
            x={col(0)}
            y={yFila(n()) + 14}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[16px] font-semibold"
          >
            {cifra(paso().balance.amortizados)}
          </text>
          <text
            x={col(1)}
            y={yFila(n()) + 14}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[16px] font-semibold"
          >
            {cifra(paso().balance.reales)}
          </text>
          <text
            x={col(2)}
            y={yFila(n()) + 14}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[16px] font-semibold"
          >
            +{cifra(paso().balance.fiFinal)}
          </text>
          <text
            x={col(3)}
            y={yFila(n()) + 14}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[16px] font-semibold"
          >
            −{cifra(paso().balance.fiInicial)}
          </text>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Cada fila es amortizado = real + Φ(después) − Φ(antes), con los números
        de una corrida real del contador.
      </p>

      <CampoDatos
        etiqueta="Cuántos incrementos, hasta 10"
        inicial="8"
        accion="Sumar"
        error={error}
        alEnviar={enviar}
        modo="numeric"
        ejemplos={[
          { nombre: "3", texto: "3" },
          { nombre: "7", texto: "7" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((texto, k) => ({
            texto,
            activa: !r.espera() && CODIGO_FASE[paso().fase] === k,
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
