/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  PRECIOS,
  conMiles,
  trazarBarra,
  trazarEscalera,
  trazarInversiones,
  type NodoLlamada,
  type PasoBarra,
  type PasoEscalera,
  type PasoInversiones,
} from "@lib/study/escenas/elegir-la-estrategia";
import { BOTON, Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

export type Capitulo = "inversiones" | "escalera" | "barra";

const INVERSIONES = [
  "función contar(a):",
  "    si a tiene un valor: devolver 0",
  "    izq, der ← las dos mitades de a",
  "    c ← contar(izq) + contar(der)",
  "    devolver c + los pares que cruzan al mezclar",
];

const ESCALERA = [
  "función f(n):",
  "    si n ≤ 1: devolver 1",
  "    devolver f(n − 1) + f(n − 2)",
];

const ESCALERA_GUARDA = [
  "función f(n):",
  "    si n ≤ 1: devolver 1",
  "    si f(n) está guardada: leerla y devolver",
  "    guardar f(n − 1) + f(n − 2) como f(n)",
  "    devolver f(n)",
];

const BARRA = [
  "mejor[0] ← 0",
  "para k desde 1 hasta n:",
  "    mejor[k] ← máximo de precio[j] + mejor[k − j], con j de 1 a k",
  "devolver mejor[n]",
];

const NIVEL = 52;
const CAJA = 28;

function Arbol(props: {
  nodos: () => readonly NodoLlamada[];
  hojas: () => number;
  niveles: () => number;
  lienzo: () => number;
  visible: (n: NodoLlamada) => boolean;
  activo: () => number | undefined;
  etiqueta: (n: NodoLlamada) => string;
  nota?: (n: NodoLlamada) => string;
  resumen: () => string;
}) {
  const xDe = (n: NodoLlamada) =>
    ((n.x + 0.5) / props.hojas()) * props.lienzo();
  const yDe = (n: NodoLlamada) => 6 + n.nivel * NIVEL;
  const anchoDe = (n: NodoLlamada) =>
    Math.min(props.lienzo() - 4, props.etiqueta(n).length * 7.4 + 5);
  const alto = () => 6 + props.niveles() * NIVEL - NIVEL + CAJA + 18;
  return (
    <svg
      role="img"
      aria-label={props.resumen()}
      viewBox={`0 0 ${props.lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={props.nodos().filter((n) => n.padre !== undefined)}>
        {(n) => {
          const padre = () => props.nodos()[n.padre!]!;
          return (
            <Show when={props.visible(n)}>
              <line
                x1={xDe(padre())}
                y1={yDe(padre()) + CAJA}
                x2={xDe(n)}
                y2={yDe(n)}
                stroke-width="1.5"
                class="stroke-border"
              />
            </Show>
          );
        }}
      </For>
      <For each={props.nodos()}>
        {(n) => (
          <Show when={props.visible(n)}>
            <rect
              x={xDe(n) - anchoDe(n) / 2}
              y={yDe(n)}
              width={anchoDe(n)}
              height={CAJA}
              rx="7"
              stroke-width={n.repetido ? 2 : 1.5}
              stroke-dasharray={n.repetido && !n.guardado ? "4 3" : undefined}
              data-foco={props.activo() === n.id || n.repetido ? "" : undefined}
              class="escena-cubeta transition-colors duration-200"
            />
            <text
              x={xDe(n)}
              y={yDe(n) + CAJA / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[13px] font-semibold"
            >
              {props.etiqueta(n)}
            </text>
            <Show when={props.nota?.(n)}>
              <text
                x={xDe(n)}
                y={yDe(n) + CAJA + 13}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {props.nota!(n)}
              </text>
            </Show>
          </Show>
        )}
      </For>
    </svg>
  );
}

function Inversiones() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoInversiones>(
    () => raiz,
    () => trazarInversiones([5, 2, 6, 1, 3, 4]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const hecho = (n: NodoLlamada) => paso().hechos.find(([id]) => id === n.id);
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 0, largoMin: 2, largoMax: 8 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarInversiones(l.valores));
  };
  const lineas = () =>
    INVERSIONES.map((texto, k) => ({
      texto,
      activa: paso().activo === undefined ? k === 2 : k === 4,
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Cruzan aquí"
          valor={paso().cruzan === undefined ? "·" : String(paso().cruzan)}
        />
        <Dato nombre="Inversiones" valor={String(paso().total)} activa />
        <Dato nombre="Trozos" valor={String(paso().llamadas)} />
        <Dato nombre="Repetidos" valor="0" />
      </div>

      <Arbol
        nodos={() => paso().nodos}
        hojas={() => paso().hojas}
        niveles={() => paso().niveles}
        lienzo={() => ancho() - 40}
        visible={() => true}
        activo={() => paso().activo}
        etiqueta={(n) => hecho(n)?.[1] ?? n.etiqueta}
        nota={(n) => {
          const h = hecho(n);
          return h ? `+${h[2]}` : "";
        }}
        resumen={() =>
          `Árbol de ${paso().llamadas} trozos, ninguno repetido. Van ${paso().total} inversiones.`
        }
      />

      <CampoDatos
        etiqueta="Tu lista, hasta 8 números"
        inicial="5, 2, 6, 1, 3, 4"
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Ordenada", texto: "1, 2, 3, 4, 5, 6" },
          { nombre: "Al revés", texto: "8, 7, 6, 5, 4, 3, 2, 1" },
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

function Escalera() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [n, setN] = createSignal(5);
  const [guardar, setGuardar] = createSignal(false);
  const r = usarPasos<PasoEscalera>(
    () => raiz,
    () => trazarEscalera(5, false),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: 5,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError("El árbol cabe con n de 2 a 5.");
    setError("");
    setN(l.valores[0]!);
    r.cargar(trazarEscalera(l.valores[0]!, guardar()));
  };
  const alternar = () => {
    setGuardar(!guardar());
    r.cargar(trazarEscalera(n(), guardar()));
  };
  const lineas = () => {
    const texto = paso().texto;
    const bloque = guardar() ? ESCALERA_GUARDA : ESCALERA;
    return bloque.map((t, k) => ({
      texto: t,
      activa:
        !r.espera() &&
        (texto.includes("guardada") ? k === 2 : k === bloque.length - 1),
    }));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Llamadas" valor={String(paso().llamadas)} activa />
        <Dato nombre="Distintas" valor={String(paso().distintas)} />
        <Dato
          nombre={`f(${n()})`}
          valor={
            paso().resultado === undefined ? "·" : conMiles(paso().resultado!)
          }
        />
      </div>

      <Arbol
        nodos={() => paso().nodos}
        hojas={() => paso().hojas}
        niveles={() => paso().niveles}
        lienzo={() => ancho() - 40}
        visible={(x) => x.id < paso().hasta}
        activo={() => paso().hasta - 1}
        etiqueta={(x) => x.etiqueta}
        resumen={() =>
          `Árbol de llamadas: ${paso().llamadas} llamadas, ${paso().distintas} distintas.`
        }
      />

      <p class="m-0 type-caption text-muted-foreground">
        Dorado: una llamada que ya apareció antes.
      </p>

      <button
        type="button"
        aria-pressed={guardar() ? "true" : "false"}
        class={`${BOTON} self-start`}
        onClick={alternar}
      >
        {guardar() ? "Dejar de guardar resultados" : "Guardar los resultados"}
      </button>

      <CampoDatos
        etiqueta="Peldaños n, de 2 a 5"
        inicial="5"
        accion="Subir"
        error={error}
        alEnviar={enviar}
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

const ALTO_TRAMO = 34;
const ROTULO = 20;

function Tramos(props: {
  tramos: () => readonly number[];
  precios: () => readonly number[];
  lienzo: () => number;
  y: number;
  rotulo: string;
  dorado: boolean;
}) {
  const unidad = () => props.lienzo() / props.precios().length;
  const piezas = () => {
    let x = 0;
    return props.tramos().map((t) => {
      const pieza = { t, x };
      x += t;
      return pieza;
    });
  };
  return (
    <g>
      <text x={0} y={props.y + 13} class="fill-muted-foreground text-[12px]">
        {props.rotulo}
      </text>
      <For keyed={false} each={piezas()}>
        {(p) => (
          <g>
            <rect
              x={p().x * unidad() + 1}
              y={props.y + ROTULO}
              width={p().t * unidad() - 2}
              height={ALTO_TRAMO}
              rx="6"
              stroke-width="1.5"
              class={
                props.dorado
                  ? "fill-gold/30 stroke-gold transition-all duration-300"
                  : "fill-card stroke-foreground transition-all duration-300"
              }
            />
            <text
              x={(p().x + p().t / 2) * unidad()}
              y={props.y + ROTULO + ALTO_TRAMO / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[13px] font-semibold"
            >
              {props.precios()[p().t - 1]}
            </text>
          </g>
        )}
      </For>
    </g>
  );
}

function Barra() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoBarra>(
    () => raiz,
    () => trazarBarra(PRECIOS),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      largoMin: 2,
      largoMax: 8,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarBarra(l.valores));
  };
  const lineas = () =>
    BARRA.map((texto, k) => ({
      texto,
      activa: !r.espera() && (paso().mitades ? k === 3 : k === 2),
    }));
  const mitades = () => (r.espera() ? undefined : paso().mitades);
  const alto = () => 2 * (ROTULO + ALTO_TRAMO) + 12;
  const total = (t: readonly number[]) =>
    t.reduce((s, x) => s + paso().precios[x - 1]!, 0);

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Largo k" valor={String(paso().k)} />
        <Dato
          nombre="Celdas de la tabla"
          valor={String(paso().precios.length + 1)}
        />
        <Dato nombre="Llamadas sin guardar" valor={conMiles(paso().llamadas)} />
      </div>

      <svg
        role="img"
        aria-label={`Barra de largo ${paso().k}, cortada en ${paso().tramos.join(" y ")}, que paga ${total(paso().tramos)}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Tramos
          tramos={() => paso().tramos}
          precios={() => paso().precios}
          lienzo={lienzo}
          y={0}
          rotulo={`Todos los primeros cortes: ${total(paso().tramos)}`}
          dorado
        />
        <Show when={mitades()}>
          {(m) => (
            <Tramos
              tramos={() => m().tramos}
              precios={() => paso().precios}
              lienzo={lienzo}
              y={ROTULO + ALTO_TRAMO + 8}
              rotulo={`Solo por la mitad: ${m().valor}`}
              dorado={false}
            />
          )}
        </Show>
      </svg>

      <div class="overflow-x-auto">
        <table class="w-full border-separate border-spacing-1 font-mono text-sm">
          <tbody>
            <tr>
              <th
                scope="row"
                class="text-left type-caption font-normal text-muted-foreground"
              >
                Largo
              </th>
              <For keyed={false} each={paso().precios}>
                {(_, k) => (
                  <td class="text-center text-muted-foreground">{k + 1}</td>
                )}
              </For>
            </tr>
            <tr>
              <th
                scope="row"
                class="text-left type-caption font-normal text-muted-foreground"
              >
                Precio
              </th>
              <For keyed={false} each={paso().precios}>
                {(v) => <td class="text-center">{v()}</td>}
              </For>
            </tr>
            <tr>
              <th
                scope="row"
                class="text-left type-caption font-normal text-muted-foreground"
              >
                Mejor
              </th>
              <For keyed={false} each={paso().precios}>
                {(_, k) => (
                  <td
                    data-activa={paso().k === k + 1 ? "" : undefined}
                    class="escena-estacion rounded-md text-center font-semibold"
                  >
                    {paso().r[k + 1] ?? "·"}
                  </td>
                )}
              </For>
            </tr>
          </tbody>
        </table>
      </div>

      <CampoDatos
        etiqueta="Precios por largo, hasta 8"
        inicial={PRECIOS.join(", ")}
        accion="Vender"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Solo entera", texto: "1, 3, 7, 12, 20, 30" },
          { nombre: "Cada trozo igual", texto: "2, 4, 6, 8, 10, 12" },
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

export default function EscenaCopias(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <>
      {c === "inversiones" ? (
        <Inversiones />
      ) : c === "escalera" ? (
        <Escalera />
      ) : (
        <Barra />
      )}
    </>
  );
}
