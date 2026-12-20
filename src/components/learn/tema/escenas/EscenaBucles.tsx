/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  cifra,
  contarBucles,
  trazarBucles,
  trazarContraste,
  type Celda,
  type Externo,
  type Interno,
  type OpcionesBucles,
} from "@lib/study/escenas/costo-total";
import { Lateral } from "./comun";
import { Elegir } from "./costo-comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

export type Capitulo = "fijo" | "triangulo" | "libre" | "contraste";

const INTERNOS: Record<Interno, string[]> = {
  uno: ["    trabajo de costo 1"],
  tres: ["    repetir 3 veces:", "        trabajo de costo 1"],
  contiene: ["    si a contiene x:  # recorre a entero"],
  todo: ["    para j desde 0 hasta n − 1:", "        trabajo de costo 1"],
  resto: ["    para j desde i + 1 hasta n − 1:", "        trabajo de costo 1"],
  duplica: [
    "    j ← 1",
    "    mientras j < n:",
    "        trabajo de costo 1",
    "        j ← j × 2",
  ],
};

function codigo(e: Externo, i: Interno, activa: boolean) {
  const lineas =
    e === "lineal"
      ? ["para i desde 0 hasta n − 1:", ...INTERNOS[i]]
      : ["i ← 1", "mientras i < n:", ...INTERNOS[i], "    i ← i × 2"];
  return lineas.map((texto) => ({
    texto,
    activa: activa && /trabajo de costo|contiene/.test(texto),
  }));
}

const ELECCION_FIJO: { id: Interno; nombre: string }[] = [
  { id: "uno", nombre: "Una operación" },
  { id: "tres", nombre: "Tres operaciones" },
  { id: "contiene", nombre: "«a contiene x»" },
];
const ELECCION_INTERNO: { id: Interno; nombre: string }[] = [
  { id: "uno", nombre: "Nada adentro" },
  { id: "tres", nombre: "3 veces" },
  { id: "todo", nombre: "j de 0 a n − 1" },
  { id: "resto", nombre: "j de i + 1 a n − 1" },
  { id: "duplica", nombre: "j se duplica" },
];
const ELECCION_EXTERNO: { id: Externo; nombre: string }[] = [
  { id: "lineal", nombre: "i sube de 1 en 1" },
  { id: "duplica", nombre: "i se duplica" },
];

const LADO_MAX = 56;
const ALTO_MAX = 340;

function Rejilla(props: {
  ancho: () => number;
  n: () => number;
  celdas: () => readonly Celda[];
  fila: () => number | undefined;
  titulo?: string;
}) {
  const columnas = () => Math.max(props.n(), 3);
  const lado = () =>
    Math.min(LADO_MAX, (props.ancho() - 64) / columnas(), ALTO_MAX / props.n());
  const encendidas = createMemo(() => {
    const m = new Map<string, boolean>();
    for (const [i, j] of props.celdas()) m.set(`${i},${j}`, true);
    return m;
  });
  const porFila = createMemo(() => {
    const m = new Map<number, number>();
    for (const [i] of props.celdas()) m.set(i, (m.get(i) ?? 0) + 1);
    return m;
  });
  const filas = () => Array.from({ length: props.n() }, (_, i) => i);
  const cols = () => Array.from({ length: columnas() }, (_, j) => j);
  const X = () => Math.max(24, (props.ancho() - lado() * columnas()) / 2);
  const Y = 24;
  return (
    <svg
      role="img"
      aria-label={`Rejilla de ${props.n()} filas con ${props.celdas().length} celdas encendidas.`}
      viewBox={`0 0 ${props.ancho()} ${Y + lado() * props.n() + 6}`}
      class="h-auto w-full text-foreground"
    >
      <Show when={props.titulo}>
        <text
          x={X()}
          y={14}
          class="fill-current font-mono text-[14px] font-semibold"
        >
          {props.titulo}
        </text>
      </Show>
      <For each={filas()}>
        {(i) => (
          <g>
            <text
              x={X() - 8}
              y={Y + lado() * (i + 0.5)}
              text-anchor="end"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {i}
            </text>
            <For each={cols()}>
              {(j) => (
                <rect
                  x={X() + j * lado() + 1}
                  y={Y + i * lado() + 1}
                  width={Math.max(1, lado() - 2)}
                  height={Math.max(1, lado() - 2)}
                  rx="3"
                  class={
                    !encendidas().get(`${i},${j}`)
                      ? "fill-foreground/10 transition-colors duration-200"
                      : props.fila() === i
                        ? "fill-gold transition-colors duration-200"
                        : "fill-foreground/40 transition-colors duration-200"
                  }
                />
              )}
            </For>
            <Show when={porFila().has(i)}>
              <text
                x={X() + columnas() * lado() + 8}
                y={Y + lado() * (i + 0.5)}
                dominant-baseline="central"
                class="fill-current font-mono text-[13px] font-semibold"
              >
                {porFila().get(i)}
              </text>
            </Show>
          </g>
        )}
      </For>
    </svg>
  );
}

const leerN = (texto: string) =>
  leerNumeros(texto, { min: 2, max: 16, largoMin: 1, largoMax: 1 });

function Construida(props: { capitulo: Exclude<Capitulo, "contraste"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const opciones: OpcionesBucles =
    c === "triangulo"
      ? { preguntarFila: 2 }
      : c === "libre"
        ? { preguntarTotal: true }
        : {};
  const [error, setError] = createSignal("");
  const [externo, setExterno] = createSignal<Externo>("lineal");
  const [interno, setInterno] = createSignal<Interno>(
    c === "fijo" ? "tres" : c === "triangulo" ? "resto" : "duplica",
  );
  const [n, setN] = createSignal(c === "libre" ? 8 : 5);
  const trazar = () => trazarBucles(externo(), interno(), n(), opciones);
  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const recargar = () => {
    flush();
    r.cargar(trazar());
  };

  const enviar = (texto: string) => {
    const l = leerN(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    recargar();
  };
  const conMil = () => contarBucles(externo(), interno(), 1000);
  const final = () => paso().fase === "fin";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "fijo"}>
        <Elegir
          etiqueta="Qué hay dentro de la vuelta"
          opciones={ELECCION_FIJO}
          actual={interno}
          alElegir={(id) => {
            setInterno(id);
            recargar();
          }}
        />
      </Show>
      <Show when={c === "libre"}>
        <Elegir
          etiqueta="El bucle de afuera"
          opciones={ELECCION_EXTERNO}
          actual={externo}
          alElegir={(id) => {
            setExterno(id);
            recargar();
          }}
        />
        <Elegir
          etiqueta="El bucle de adentro"
          opciones={ELECCION_INTERNO}
          actual={interno}
          alElegir={(id) => {
            setInterno(id);
            recargar();
          }}
        />
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={String(paso().n)} />
        <Dato
          nombre="Esta vuelta"
          valor={String(paso().sumandos.at(-1)?.veces ?? "·")}
        />
        <Dato nombre="Total" valor={cifra(paso().total)} activa={!final()} />
        <Dato
          nombre="Con n = 1000"
          valor={final() ? cifra(conMil()) : "·"}
          activa={final()}
        />
      </div>

      <Rejilla
        ancho={() => ancho() - 40}
        n={n}
        celdas={() => paso().celdas}
        fila={() => paso().i}
      />

      <CampoDatos
        etiqueta="n, hasta 16"
        inicial={String(n())}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        modo="numeric"
        ejemplos={[
          { nombre: "n = 4", texto: "4" },
          { nombre: "n = 12", texto: "12" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          codigo(externo(), interno(), paso().fase === "vuelta" && !r.espera())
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

const CONTRASTE = [
  "función uno(n):",
  "    para i desde 0 hasta n − 1:",
  "        j ← 1",
  "        mientras j < n:",
  "            trabajo de costo 1",
  "            j ← j × 2",
  "",
  "función dos(a):       # a tiene n valores",
  "    para i desde 0 hasta n − 1:",
  "        borrar la primera posición de a",
];

function Contraste() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [n, setN] = createSignal(16);
  const r = usarPasos(
    () => raiz,
    () => trazarContraste(n()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const juntas = () => lienzo() >= 620;
  const cada = () => (juntas() ? (lienzo() - 16) / 2 : lienzo());

  const enviar = (texto: string) => {
    const l = leerN(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    flush();
    r.cargar(trazarContraste(n()));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={String(paso().n)} />
        <Dato nombre="uno, dos bucles" valor={String(paso().uno.length)} />
        <Dato nombre="dos, un bucle" valor={String(paso().dos.length)} activa />
      </div>

      <div class={juntas() ? "grid grid-cols-2 gap-4" : "flex flex-col gap-4"}>
        <Rejilla
          ancho={cada}
          n={n}
          celdas={() => paso().uno}
          fila={() => paso().i}
          titulo="uno"
        />
        <Rejilla
          ancho={cada}
          n={n}
          celdas={() => paso().dos}
          fila={() => paso().i}
          titulo="dos"
        />
      </div>

      <CampoDatos
        etiqueta="n, hasta 16"
        inicial="16"
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        modo="numeric"
        ejemplos={[
          { nombre: "n = 4", texto: "4" },
          { nombre: "n = 8", texto: "8" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CONTRASTE.map((texto) => ({
            texto,
            activa:
              paso().fase === "vuelta" && /trabajo de|borrar la/.test(texto),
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

export default function EscenaBucles(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo === "contraste"}
      fallback={
        <Construida
          capitulo={props.capitulo as Exclude<Capitulo, "contraste">}
        />
      }
    >
      <Contraste />
    </Show>
  );
}
