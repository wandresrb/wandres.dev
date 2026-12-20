/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import {
  leerEscala,
  leerGrado,
  leerMemoria,
  leerRegistros,
  medirGrado,
  medirPasadas,
  relojAcceso,
  relojCuenta,
  relojExterno,
  tiempo,
  type Barra,
  type PasoReloj,
} from "@lib/study/escenas/datos-masivos";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "cuenta" | "acceso" | "externo" | "grado" | "pasadas";

const DOS_EN_DOS = "1600, 200, 10";
const CARTA: Record<
  Capitulo,
  {
    inicial: string;
    etiqueta: string;
    accion: string;
    ejemplos: { nombre: string; texto: string }[];
    codigo: string[];
    pasos: (texto: string) => PasoReloj[] | string;
  }
> = {
  cuenta: {
    inicial: "10^9",
    etiqueta: "Tu n, de 1000 a 10^15",
    accion: "Contar",
    ejemplos: [
      { nombre: "Un millón", texto: "10^6" },
      { nombre: "Un billón", texto: "10^12" },
    ],
    codigo: [
      "n ← registros del archivo",
      "c ← n × log₂ n",
      "tiempo ← c × 1 nanosegundo",
      "ordenar(archivo)  # y esperar",
    ],
    pasos: (texto) => {
      const n = leerRegistros(texto);
      return n ? relojCuenta(n) : "Escribe un n entre 1000 y 10^15.";
    },
  },
  acceso: {
    inicial: "10^9",
    etiqueta: "Tu n, de 1000 a 10^15",
    accion: "Contar",
    ejemplos: [
      { nombre: "Un millón", texto: "10^6" },
      { nombre: "Un billón", texto: "10^12" },
    ],
    codigo: [
      "tiempo de un acceso según dónde esté el dato",
      "tiempo ← n × log₂ n × una lectura",
    ],
    pasos: (texto) => {
      const n = leerRegistros(texto);
      return n ? relojAcceso(n) : "Escribe un n entre 1000 y 10^15.";
    },
  },
  externo: {
    inicial: "10^9, 10^7, 1000",
    etiqueta: "N, M, B",
    accion: "Calcular",
    ejemplos: [
      { nombre: "Poca memoria", texto: "10^9, 10^5, 1000" },
      { nombre: "Más datos", texto: "10^12, 10^7, 1000" },
    ],
    codigo: [
      "corridas ← ⌈N / M⌉",
      "k ← ⌊M / B⌋ − 1",
      "pasadas ← el menor p con k^p ≥ corridas",
      "t ← 2 × ⌈N / B⌉ × (1 + pasadas)",
      "tiempo ← t × 100 microsegundos",
    ],
    pasos: (texto) => {
      const l = leerEscala(texto);
      return l.ok ? relojExterno(l.tamanos) : l.error;
    },
  },
  grado: {
    inicial: DOS_EN_DOS,
    etiqueta: "N, M, B",
    accion: "Medir",
    ejemplos: [
      { nombre: "Más corridas", texto: "5000, 100, 10" },
      { nombre: "Poca memoria", texto: "1000, 60, 10" },
    ],
    codigo: [
      "para cada k de 2 a ⌊M / B⌋ − 1:",
      "    ordenar_externo(archivo) con grado k",
      "    apuntar las transferencias",
    ],
    pasos: (texto) => {
      const l = leerGrado(texto);
      return l.ok ? medirGrado(l.tamanos) : l.error;
    },
  },
  pasadas: {
    inicial: "10^7, 1000",
    etiqueta: "M, B",
    accion: "Contar",
    ejemplos: [
      { nombre: "Poca memoria", texto: "10^5, 1000" },
      { nombre: "Bloques pequeños", texto: "10^7, 10" },
    ],
    codigo: [
      "quedan ← ⌈N / M⌉",
      "pasadas ← 0",
      "mientras quedan > 1:",
      "    quedan ← ⌈quedan / k⌉",
      "    pasadas ← pasadas + 1",
    ],
    pasos: (texto) => {
      const l = leerMemoria(texto);
      return l.ok ? medirPasadas(l.tamanos) : l.error;
    },
  },
};

const MIN = -9;
const MAX = Math.log10(3.156e9);
const MARCAS: { s: number; nombre: string }[] = [
  { s: 1e-9, nombre: "1 ns" },
  { s: 1e-6, nombre: "1 µs" },
  { s: 1e-3, nombre: "1 ms" },
  { s: 1, nombre: "1 s" },
  { s: 60, nombre: "1 min" },
  { s: 3600, nombre: "1 h" },
  { s: 86400, nombre: "1 día" },
  { s: 3.156e7, nombre: "1 año" },
];
const FILAS: Partial<Record<Capitulo, number>> = {
  cuenta: 2,
  acceso: 4,
  externo: 2,
};
const ALTO_FILA = 46;
const ALTO_REGLA = 58;

const TONO: Record<Barra["tono"], string> = {
  oro: "fill-gold",
  base: "fill-foreground/40",
  espera: "fill-foreground/10 stroke-foreground/50",
};

export default function EscenaReloj(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const carta = CARTA[props.capitulo];
  const [error, setError] = createSignal("");
  const [version, setVersion] = createSignal(0);
  const r = usarPasos<PasoReloj>(
    () => raiz,
    () => carta.pasos(carta.inicial) as PasoReloj[],
  );
  const paso = r.paso;
  const ancho = usarAncho(() => raiz);
  const largo = () => ancho() - 40;
  const conRegla = FILAS[props.capitulo] !== undefined;
  const filas = FILAS[props.capitulo] ?? 0;
  const alto = filas * ALTO_FILA + ALTO_REGLA;
  const x = (s: number) =>
    (largo() * Math.max(0, Math.log10(s) - MIN)) / (MAX - MIN);

  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const medida = createMemo<Medida | undefined>(() => {
    const m = paso().medida;
    if (!m) return undefined;
    return {
      forma: m.forma,
      marcas: m.marcas,
      ejeX: m.ejeX,
      ejeY: m.ejeY,
      series: m.series,
      compacto: props.capitulo === "grado",
      hasta: r.espera() ? m.hasta - 1 : m.hasta,
    };
  });
  let pintada = -1;
  createEffect(
    () => {
      const g = grafica();
      const m = medida();
      if (!g || !m) return undefined;
      return [g, m, version()] as const;
    },
    (next) => {
      if (!next) return;
      const [g, m, v] = next;
      g.pintar(m, v !== pintada, !reducido());
      pintada = v;
    },
  );
  onSettled(() => {
    if (!lienzo) return;
    const nodo = lienzo;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(nodo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(nodo));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });

  const enviar = (texto: string) => {
    const pasos = carta.pasos(texto);
    if (typeof pasos === "string") return setError(pasos);
    setError("");
    r.cargar(pasos);
    setVersion(version() + 1);
  };
  const lineas = () =>
    carta.codigo.map((texto, k) => ({
      texto,
      activa: !r.espera() && paso().activas.includes(k),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={r.espera() && d().oculto ? "?" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <Show
        when={conRegla}
        fallback={
          <div
            ref={lienzo}
            role="img"
            aria-label={`${paso().medida?.ejeY} según ${paso().medida?.ejeX}. Los números están encima.`}
            class="h-[clamp(14rem,32dvh,22rem)] w-full"
          />
        }
      >
        <svg
          role="img"
          aria-label={
            paso().barras.length
              ? `Regla de tiempo: ${paso()
                  .barras.map((b) => `${b.nombre}, ${tiempo(b.segundos)}`)
                  .join("; ")}.`
              : "Regla de tiempo, aún vacía."
          }
          viewBox={`0 0 ${largo()} ${alto}`}
          class="h-auto w-full text-foreground"
        >
          <For keyed={false} each={paso().barras}>
            {(b, k) => (
              <g>
                <text
                  x={0}
                  y={k * ALTO_FILA + 14}
                  class="fill-current text-[13px]"
                >
                  {b().nombre}
                </text>
                <text
                  x={largo()}
                  y={k * ALTO_FILA + 14}
                  text-anchor="end"
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {tiempo(b().segundos)}
                </text>
                <rect
                  x={0}
                  y={k * ALTO_FILA + 20}
                  width={x(b().segundos)}
                  height={14}
                  rx="4"
                  stroke-dasharray={b().tono === "espera" ? "4 3" : undefined}
                  class={`transition-[width] duration-500 ${TONO[b().tono]}`}
                />
              </g>
            )}
          </For>
          <line
            x1={0}
            x2={largo()}
            y1={alto - ALTO_REGLA + 10}
            y2={alto - ALTO_REGLA + 10}
            stroke-width="1.5"
            class="stroke-border"
          />
          <For each={MARCAS}>
            {(m, k) => (
              <g>
                <line
                  x1={x(m.s)}
                  x2={x(m.s)}
                  y1={alto - ALTO_REGLA + 4}
                  y2={alto - ALTO_REGLA + 16}
                  stroke-width="1.5"
                  class="stroke-border"
                />
                <text
                  x={x(m.s)}
                  y={alto - ALTO_REGLA + 32 + (k() % 2) * 16}
                  text-anchor={k() === 0 ? "start" : "middle"}
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {m.nombre}
                </text>
              </g>
            )}
          </For>
        </svg>
        <p class="m-0 type-caption text-muted-foreground">
          La regla multiplica: de una marca a otra hay miles de veces, no unos
          pocos milímetros.
        </p>
      </Show>

      <CampoDatos
        etiqueta={carta.etiqueta}
        inicial={carta.inicial}
        accion={carta.accion}
        error={error}
        alEnviar={enviar}
        ejemplos={carta.ejemplos}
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
