/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { MAPA, conMiles, trazarMapa } from "@lib/study/escenas/vuelta-atras";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

const CODIGO = [
  { texto: "función pintar(región):", clave: "entra" },
  { texto: "    si región = 6:" },
  { texto: "        coloraciones ← coloraciones + 1" },
  { texto: "        devolver" },
  { texto: "    para color desde 1 hasta k:" },
  {
    texto: "        si ningún vecino tiene ese color:  # la poda",
    clave: "poda",
  },
  { texto: "            poner(región, color)  # hacer", clave: "hacer" },
  { texto: "            pintar(región + 1)" },
  { texto: "            borrar(región)  # deshacer", clave: "deshacer" },
];

const TINTAS = [
  "fill-chart-1/50",
  "fill-chart-2/50",
  "fill-chart-3/50",
  "fill-chart-4/50",
  "fill-chart-5/50",
];

const ALTO_FILA = 92;
const MARGEN = 3;

export default function EscenaMapa() {
  let raiz: HTMLDivElement | undefined;
  let marco: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarMapa(3, true),
  );
  const ancho = usarAncho(() => marco);
  const paso = r.paso;
  const unidad = () => (ancho() - 2 * MARGEN) / 12;
  const alto = () => 2 * ALTO_FILA + 2 * MARGEN;

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 2, max: 5, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarMapa(l.valores[0]!, true));
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa:
        !r.espera() && l.clave !== undefined && paso().lineas.includes(l.clave),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Colocaciones"
          valor={conMiles(paso().colocaciones)}
          activa={paso().fase === "pinta"}
        />
        <Dato
          nombre="Coloraciones"
          valor={paso().fase === "fin" ? conMiles(paso().soluciones) : "?"}
          activa={paso().fase === "fin"}
        />
        <Dato
          nombre="Sin comprobar hasta el final"
          valor={paso().fase === "fin" ? conMiles(paso().sinPoda) : "?"}
        />
      </div>

      <div ref={marco} class="w-full min-w-0">
        <svg
          role="img"
          aria-label={`Mapa de seis regiones y ocho fronteras. ${MAPA.regiones
            .map(
              (g, k) =>
                `${g.nombre}: ${paso().colores[k]! >= 0 ? `color ${paso().colores[k]! + 1}` : "sin pintar"}`,
            )
            .join(", ")}.`}
          viewBox={`0 0 ${ancho()} ${alto()}`}
          class="block h-auto w-full text-foreground"
        >
          <For each={MAPA.regiones} keyed={false}>
            {(g, k) => {
              const pintada = () => paso().colores[k]!;
              const x = () => MARGEN + g().x0 * unidad();
              const y = () => MARGEN + g().fila * ALTO_FILA;
              const w = () => (g().x1 - g().x0) * unidad();
              const activa = () => !r.espera() && paso().region === k;
              const choca = () => !r.espera() && paso().choques.includes(k);
              return (
                <g>
                  <rect
                    x={x()}
                    y={y()}
                    width={w() - 3}
                    height={ALTO_FILA - 3}
                    rx="10"
                    stroke-width="1.5"
                    class="escena-cubeta"
                  />
                  <Show when={pintada() >= 0}>
                    <rect
                      x={x()}
                      y={y()}
                      width={w() - 3}
                      height={ALTO_FILA - 3}
                      rx="10"
                      class={[
                        "transition-colors duration-200",
                        TINTAS[pintada()],
                      ]}
                    />
                  </Show>
                  <Show when={activa() || choca()}>
                    <rect
                      x={x()}
                      y={y()}
                      width={w() - 3}
                      height={ALTO_FILA - 3}
                      rx="10"
                      stroke-width="2.5"
                      stroke-dasharray={choca() ? "6 4" : undefined}
                      class={[
                        "fill-none",
                        activa() ? "stroke-gold" : "stroke-destructive",
                      ]}
                    />
                  </Show>
                  <text
                    x={x() + (w() - 3) / 2}
                    y={y() + 36}
                    text-anchor="middle"
                    class="fill-foreground font-mono text-[16px] font-semibold"
                  >
                    {g().nombre}
                  </text>
                  <Show when={pintada() >= 0}>
                    <text
                      x={x() + (w() - 3) / 2}
                      y={y() + 58}
                      text-anchor="middle"
                      class="fill-foreground font-mono text-[13px]"
                    >
                      {pintada() + 1}
                    </text>
                  </Show>
                </g>
              );
            }}
          </For>
        </svg>
      </div>

      <p class="m-0 type-caption text-muted-foreground">
        Dos regiones son vecinas si comparten un borde. El número bajo la letra
        es su color.
      </p>

      <CampoDatos
        etiqueta="Cuántos colores, de 2 a 5"
        inicial="3"
        accion="Pintar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "2 colores", texto: "2" },
          { nombre: "4 colores", texto: "4" },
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
