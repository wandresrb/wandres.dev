/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  DIGO_1,
  leerBits,
  trazarApuesta,
  trazarLider,
  type Bit,
  type FaseLider,
  type PasoLider,
} from "@lib/study/escenas/pesos-multiplicativos";
import { BOTON, Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "adversario" | "secuencia" | "apuesta";

type Linea = { texto: string; fases?: readonly FaseLider[] };

const SEGUIR: Linea[] = [
  { texto: "en cada ronda:" },
  { texto: "    e ← experto con menos errores", fases: ["sigue"] },
  { texto: "    predecir lo que diga e", fases: ["sigue"] },
  { texto: "    recibir la respuesta real y", fases: ["responde"] },
  { texto: "    sumar un error a quien falló", fases: ["responde"] },
];

const CODIGO: Record<Capitulo, Linea[]> = {
  adversario: [
    ...SEGUIR.slice(0, 3),
    { texto: "    y ← lo contrario de tu predicción", fases: ["responde"] },
    SEGUIR[4]!,
  ],
  secuencia: SEGUIR,
  apuesta: [
    { texto: "en cada ronda:" },
    { texto: "    d ← tu regla, la que sea", fases: ["decide"] },
    { texto: "    y ← 1 − d  # el adversario ve d", fases: ["responde"] },
    { texto: "    tú fallas", fases: ["responde"] },
    { texto: "    falla un solo experto", fases: ["responde"] },
  ],
};

const ETIQUETA: Record<Capitulo, { campo: string; accion: string }> = {
  adversario: { campo: "Rondas, de 2 a 12", accion: "Enfrentar" },
  secuencia: { campo: "Tus respuestas reales", accion: "Ejecutar" },
  apuesta: { campo: "Otra partida: rondas, de 2 a 12", accion: "Jugar" },
};

const INICIAL: Record<Capitulo, string> = {
  adversario: "6",
  secuencia: "1 0 1 1 0 0",
  apuesta: "6",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  adversario: [
    { nombre: "4 rondas", texto: "4" },
    { nombre: "12 rondas", texto: "12" },
  ],
  secuencia: [
    { nombre: "Siempre 1", texto: "1 1 1 1 1 1" },
    { nombre: "Alterna", texto: "0 1 0 1 0 1 0 1" },
    { nombre: "En rachas", texto: "1 1 1 0 0 0 1 1 1" },
  ],
  apuesta: [],
};

const ALTO = 232;
const Y_CARTA = 30;
const ALTO_CARTA = 62;
const Y_CINTA = 142;
const IZQ_CINTA = 40;

export default function EscenaLider(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [T, setT] = createSignal(6);
  const [decisiones, setDecisiones] = createSignal<readonly Bit[]>([]);

  const primeros = (): PasoLider[] => {
    if (c === "adversario") return trazarLider(undefined, 6);
    if (c === "secuencia") return trazarLider([1, 0, 1, 1, 0, 0]);
    return trazarApuesta([], 6);
  };
  const r = usarPasos(() => raiz, primeros);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const carta = () => (W() - 16) / 2;
  const xCarta = (e: number) => e * (carta() + 16);
  const celda = createMemo(() => (W() - IZQ_CINTA) / paso().T);
  const xCelda = (t: number) => IZQ_CINTA + t * celda();
  const marca = createMemo(() =>
    Math.min(12, Math.max(4, carta() / paso().T - 3)),
  );

  const decidir = (d: Bit) => {
    const ronda = paso().ronda;
    const nuevas = [...decisiones().slice(0, ronda), d];
    setDecisiones(nuevas);
    r.cargar(trazarApuesta(nuevas, T()));
    r.irA(2 * ronda + 1);
  };

  const enviar = (texto: string) => {
    if (c === "secuencia") {
      const l = leerBits(texto);
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazarLider(l.bits));
    }
    const l = leerNumeros(texto, { min: 2, max: 12, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    const n = l.valores[0]!;
    setT(n);
    if (c === "adversario") return r.cargar(trazarLider(undefined, n));
    setDecisiones([]);
    r.cargar(trazarApuesta([], n));
  };

  const lineas = () =>
    CODIGO[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const mejor = () => Math.min(...paso().errores);
  const decide = () => (c === "apuesta" ? r.espera() : undefined);

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Ronda"
          valor={`${Math.min(paso().ronda + 1, paso().T)} de ${paso().T}`}
        />
        <Dato
          nombre="Tus errores"
          valor={String(paso().m)}
          activa={paso().fase === "responde"}
        />
        <Dato nombre="El mejor experto" valor={String(mejor())} />
      </div>

      <svg
        role="img"
        aria-label={`E0 lleva ${paso().errores[0]} errores y E1 lleva ${paso().errores[1]}. Tú llevas ${paso().m} en ${paso().historia.length} rondas.`}
        viewBox={`0 0 ${W()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={[0, 1] as const}>
          {(e) => {
            const seguido = () => paso().sigues === e;
            const fallo = () => {
              const y = paso().y;
              return y !== undefined && y !== (e === 0 ? 1 : 0);
            };
            return (
              <g>
                <rect
                  x={xCarta(e)}
                  y={Y_CARTA}
                  width={carta()}
                  height={ALTO_CARTA}
                  rx="12"
                  stroke-width="1.5"
                  data-foco={seguido() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xCarta(e) + 12}
                  y={Y_CARTA + 22}
                  class="fill-current font-mono text-[15px] font-semibold"
                >
                  E{e}
                </text>
                <Show when={fallo()}>
                  <text
                    x={xCarta(e) + carta() - 12}
                    y={Y_CARTA + 22}
                    text-anchor="end"
                    class="fill-destructive text-[13px] font-semibold"
                  >
                    falla
                  </text>
                </Show>
                <text
                  x={xCarta(e) + 12}
                  y={Y_CARTA + 46}
                  class="fill-muted-foreground text-[13px]"
                >
                  dice siempre {e === 0 ? 1 : 0}
                </text>
                <For
                  each={Array.from({ length: paso().errores[e] }, (_, k) => k)}
                  keyed={false}
                >
                  {(k) => (
                    <rect
                      x={xCarta(e) + k() * (marca() + 3)}
                      y={Y_CARTA + ALTO_CARTA + 8}
                      width={marca()}
                      height={12}
                      rx="3"
                      class="fill-destructive/70"
                    />
                  )}
                </For>
              </g>
            );
          }}
        </For>
        <g data-cinta>
          <Show when={paso().sigues !== undefined}>
            <Vuelo
              x={() => xCarta(paso().sigues ?? 0) + carta() / 2}
              y={() => 2}
            >
              <rect
                x={-52}
                y={0}
                width={104}
                height={22}
                rx="11"
                class="fill-gold"
              />
              <text
                y={15}
                text-anchor="middle"
                class="fill-background text-[13px] font-semibold"
              >
                sigues a E{paso().sigues}
              </text>
            </Vuelo>
          </Show>
        </g>

        <text x={0} y={Y_CINTA + 17} class="fill-muted-foreground text-[13px]">
          Tú
        </text>
        <text x={0} y={Y_CINTA + 49} class="fill-muted-foreground text-[13px]">
          Real
        </text>
        <For each={Array.from({ length: paso().T }, (_, t) => t)} keyed={false}>
          {(t) => {
            const h = () => paso().historia[t()];
            const ahora = () => t() === paso().ronda && paso().fase !== "fin";
            const falla = () => h() !== undefined && h()!.tuya !== h()!.y;
            return (
              <g>
                <rect
                  x={xCelda(t()) + 1}
                  y={Y_CINTA}
                  width={celda() - 2}
                  height={60}
                  rx="6"
                  stroke-width="1.5"
                  data-foco={ahora() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xCelda(t()) + celda() / 2}
                  y={Y_CINTA + 18}
                  text-anchor="middle"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {h()?.tuya ?? (ahora() ? (paso().tuya ?? "") : "")}
                </text>
                <text
                  x={xCelda(t()) + celda() / 2}
                  y={Y_CINTA + 49}
                  text-anchor="middle"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {h()?.y ?? ""}
                </text>
                <Show when={h()}>
                  <text
                    x={xCelda(t()) + celda() / 2}
                    y={Y_CINTA + 80}
                    text-anchor="middle"
                    class={[
                      "text-[14px] font-semibold",
                      falla() ? "fill-destructive" : "fill-muted-foreground",
                    ]}
                  >
                    {falla() ? "✗" : "✓"}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
      </svg>

      <CampoDatos
        etiqueta={ETIQUETA[c].campo}
        inicial={INICIAL[c]}
        accion={ETIQUETA[c].accion}
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={c === "apuesta" ? () => undefined : r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={decide()}>
          {(p) => (
            <div class="flex flex-wrap gap-2">
              <For each={p().opciones}>
                {(o) => (
                  <button
                    type="button"
                    class={BOTON}
                    onClick={() => decidir(o === DIGO_1 ? 1 : 0)}
                  >
                    {o}
                  </button>
                )}
              </For>
            </div>
          )}
        </Show>
      </Lateral>
    </div>
  );
}
