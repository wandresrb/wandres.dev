/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarDigitos,
  type PasoDigitos,
  type Variante,
} from "@lib/study/escenas/limite-de-ordenar";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "pasadas" | "error";

const INICIAL = "329, 457, 657, 839, 436, 720, 355";

const EJEMPLOS = [
  { nombre: "Con repetidos", texto: "52, 25, 52, 7" },
  { nombre: "Misma centena", texto: "329, 355, 318, 301" },
];

const VARIANTES: { id: Variante; nombre: string }[] = [
  { id: "menos", nombre: "Unidades primero" },
  { id: "mas", nombre: "Centenas primero" },
  { id: "inestable", nombre: "Pasada no estable" },
];

type Fase = PasoDigitos["fase"];
type Linea = { texto: string; fases?: readonly Fase[] };

const CODIGO: Record<Variante, Linea[]> = {
  menos: [
    { texto: "función digitos(a, d):  # claves de d cifras" },
    { texto: "    para p desde 0 hasta d − 1:" },
    { texto: "        repartir a por la cifra p", fases: ["reparte"] },
    { texto: "        recoger sin cambiar el orden", fases: ["recoge"] },
    { texto: "    devolver a", fases: ["fin"] },
  ],
  mas: [
    { texto: "función digitos(a, d):" },
    { texto: "    para p desde d − 1 hasta 0:  # el error" },
    { texto: "        repartir a por la cifra p", fases: ["reparte"] },
    { texto: "        recoger sin cambiar el orden", fases: ["recoge"] },
    { texto: "    devolver a", fases: ["fin"] },
  ],
  inestable: [
    { texto: "función digitos(a, d):" },
    { texto: "    para p desde 0 hasta d − 1:" },
    { texto: "        repartir a por la cifra p", fases: ["reparte"] },
    {
      texto: "        recoger cada cubeta al revés  # el error",
      fases: ["recoge"],
    },
    { texto: "    devolver a", fases: ["fin"] },
  ],
};

const NOMBRES = ["Unidades", "Decenas", "Centenas"];

const LEER = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 999, largoMin: 2, largoMax: 8 });

const FICHA_ALTO = 26;
const Y_FILA = 4;
const Y_CUBETAS = Y_FILA + FICHA_ALTO + 28;
const CABEZA = 20;
const PASO_PILA = FICHA_ALTO + 3;

export default function EscenaDigitos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const conError = props.capitulo === "error";
  const [error, setError] = createSignal("");
  const [variante, setVariante] = createSignal<Variante>("menos");
  const primero = LEER(INICIAL);
  const [valores, setValores] = createSignal<readonly number[]>(
    primero.ok ? primero.valores : [1, 0],
  );
  const trazar = (v: readonly number[]) => trazarDigitos(v, variante());
  const r = usarPasos(
    () => raiz,
    () => trazar(valores()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;

  const enviar = (texto: string) => {
    const l = LEER(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setValores(l.valores);
    r.cargar(trazar(l.valores));
  };
  const elegir = (v: Variante) => {
    setVariante(v);
    flush();
    r.cargar(trazar(valores()));
  };
  const lineas = () =>
    CODIGO[variante()].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const invariante = () => {
    const p = paso();
    if (p.fase !== "recoge" && p.fase !== "fin") return "—";
    return p.invariante ? "Sí" : "No";
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={conError}>
        <div
          role="group"
          aria-label="Versión del algoritmo"
          class="flex flex-wrap gap-2"
        >
          <For each={VARIANTES}>
            {(v) => (
              <button
                type="button"
                aria-pressed={variante() === v.id ? "true" : "false"}
                class={variante() === v.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(v.id)}
              >
                {v.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Cifra" valor={NOMBRES[paso().p] ?? "—"} activa />
        <Dato
          nombre={`¿Ordenado por sus últimas ${Math.max(1, paso().pasada)} cifras?`}
          valor={invariante()}
        />
        <Dato nombre="Pasos" valor={String(paso().pasos)} />
      </div>

      <Tablero paso={paso} pasos={r.pasos} ancho={ancho} />

      <p class="m-0 type-caption text-muted-foreground">
        Arriba, el array. Abajo, una cubeta por cifra, de 0 a 9. La raya dorada
        marca la cifra que lee esta pasada.
      </p>

      <CampoDatos
        etiqueta="Tus números, de 0 a 999"
        inicial={INICIAL}
        accion="Ordenar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={paso().fase === "fin"}>
          <p class="m-0 type-body font-semibold">
            {paso().ordenado ? "Ordenado." : "No quedó ordenado."}
          </p>
        </Show>
      </Lateral>
    </div>
  );
}

function Tablero(props: {
  paso: () => PasoDigitos;
  pasos: () => PasoDigitos[];
  ancho: () => number;
}) {
  const paso = props.paso;
  const lienzo = () => props.ancho() - 40;
  const cubeta = () => lienzo() / 10;
  const n = () => paso().valores.length;
  const ficha = createMemo(() => Math.min(52, cubeta() - 2));
  const letra = () => (ficha() < 36 ? 12 : 15);
  const paso_x = () => Math.min(64, lienzo() / n());
  const x0 = () => (lienzo() - paso_x() * n()) / 2;
  const pila = createMemo(() =>
    Math.max(
      1,
      ...props.pasos().flatMap((p) => p.cubetas.map((b) => b.length)),
    ),
  );
  const altoCubeta = () => CABEZA + pila() * PASO_PILA + 3;
  const alto = () => Y_CUBETAS + altoCubeta() + 2;
  const ids = createMemo(() => paso().valores.map((_, k) => k));
  const donde = (id: number) => {
    const p = paso();
    const k = p.fila.indexOf(id);
    if (k >= 0)
      return {
        x: x0() + k * paso_x() + (paso_x() - ficha()) / 2,
        y: Y_FILA,
      };
    const b = p.cubetas.findIndex((c) => c.includes(id));
    return {
      x: b * cubeta() + (cubeta() - ficha()) / 2,
      y: Y_CUBETAS + CABEZA + p.cubetas[b]!.indexOf(id) * PASO_PILA,
    };
  };

  return (
    <svg
      role="img"
      aria-label={`Array: ${paso()
        .fila.map((id) => paso().valores[id])
        .join(", ")}. En cubetas: ${paso()
        .cubetas.flat()
        .map((id) => paso().valores[id])
        .join(", ")}.`}
      viewBox={`0 0 ${lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For keyed={false} each={Array.from({ length: 10 })}>
        {(_, b) => (
          <g>
            <rect
              x={b * cubeta() + 1}
              y={Y_CUBETAS}
              width={cubeta() - 2}
              height={altoCubeta()}
              rx="7"
              stroke-width="1"
              class="fill-none stroke-border"
            />
            <text
              x={b * cubeta() + cubeta() / 2}
              y={Y_CUBETAS + 14}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {b}
            </text>
          </g>
        )}
      </For>
      <For each={ids()}>
        {(id) => (
          <FichaNumero
            valor={() => paso().valores[id] ?? 0}
            d={() => paso().d}
            p={() => paso().p}
            ancho={ficha}
            letra={letra}
            leyendo={() => paso().fase !== "inicio" && paso().fase !== "fin"}
            x={() => donde(id).x}
            y={() => donde(id).y}
          />
        )}
      </For>
    </svg>
  );
}

function FichaNumero(props: {
  valor: () => number;
  d: () => number;
  p: () => number;
  ancho: () => number;
  letra: () => number;
  leyendo: () => boolean;
  x: () => number;
  y: () => number;
}) {
  const cifras = () => [...String(props.valor()).padStart(props.d(), "0")];
  const ancho = () => props.letra() * 0.6;
  const marca = () =>
    props.ancho() / 2 +
    (props.d() - 1 - props.p() - (props.d() - 1) / 2) * ancho() -
    ancho() / 2;
  return (
    <Vuelo x={props.x} y={props.y}>
      <rect
        width={props.ancho()}
        height={FICHA_ALTO}
        rx="6"
        stroke-width="1.5"
        class="escena-cubeta"
      />
      <text
        x={props.ancho() / 2}
        y={FICHA_ALTO / 2 - 1}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "fill-current font-mono",
          props.letra() < 15 ? "text-[12px]" : "text-[15px]",
        ]}
      >
        <For keyed={false} each={cifras()}>
          {(c, k) => (
            <tspan
              class={
                props.leyendo() && props.d() - 1 - k === props.p()
                  ? "fill-current font-bold"
                  : "fill-muted-foreground"
              }
            >
              {c()}
            </tspan>
          )}
        </For>
      </text>
      <Show when={props.leyendo()}>
        <rect
          x={marca()}
          y={FICHA_ALTO - 5}
          width={ancho()}
          height={2}
          class="fill-gold"
        />
      </Show>
    </Vuelo>
  );
}
