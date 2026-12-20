/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  CASOS_RONDAS,
  ENTRADAS,
  MODOS_MEZCLA,
  SEMILLA_INICIAL,
  cubetaDe,
  fraccionCola,
  leerSemilla,
  pasosCola,
  pasosCosto,
  pasosDuelo,
  pasosEntradas,
  pasosMezcla,
  pasosMoneda,
  pasosRondas,
  type CasoRondas,
  type ModoMezcla,
  type PanelCorridas,
  type PasoCorridas,
  type TipoEntrada,
} from "@lib/study/escenas/aleatorizados";
import { cifra } from "@lib/study/escenas/quicksort";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Control } from "./region-partes";

export type Capitulo =
  "moneda" | "entradas" | "costo" | "cola" | "duelo" | "rondas" | "mezcla";

const SELECCIONAR = [
  "repetir mil veces:",
  "    c ← comparaciones de seleccionar(a, k)",
  "    sumar 1 a la barra de c",
];

const CODIGO: Record<Capitulo, { lineas: string[]; activas: number[] }> = {
  moneda: {
    lineas: [
      "función hasta_cara():",
      "    t ← 0",
      "    repetir:",
      "        t ← t + 1",
      "        si la moneda sale cara:",
      "            devolver t",
    ],
    activas: [4, 5],
  },
  entradas: {
    lineas: [
      "para cada programa:",
      "    repetir mil veces:",
      "        a ← la entrada elegida",
      "        contar seleccionar(a, n)",
    ],
    activas: [3],
  },
  costo: { lineas: SELECCIONAR, activas: [1, 2] },
  cola: {
    lineas: [
      "media ← promedio de las mil corridas",
      "umbral ← c × media",
      "medido ← corridas por encima del umbral",
      "# Markov: medido ≤ 1/c",
    ],
    activas: [2, 3],
  },
  duelo: {
    lineas: [
      "función las_vegas(cinta):",
      "    repetir:",
      "        p ← posición al azar",
      "        si cinta[p] = 1: devolver p",
      "",
      "función monte_carlo(cinta, k):",
      "    repetir k veces:",
      "        p ← posición al azar",
      "        si cinta[p] = 1: devolver p",
      "    devolver nada",
    ],
    activas: [3, 8],
  },
  rondas: {
    lineas: [
      "función parece_producto(A, B, C, rondas):",
      "    repetir rondas veces:",
      "        r ← vector al azar de 0 y 1",
      "        izquierda ← A × (B × r)",
      "        derecha ← C × r",
      "        si izquierda ≠ derecha:",
      "            devolver falso",
      "    devolver verdadero",
    ],
    activas: [5, 6],
  },
  mezcla: {
    lineas: [
      "función seleccionar_mezclando(a, k):",
      "    mezclar a  # al ejecutar, nunca en el código",
      "    devolver seleccionar(a, k)  # pivote: a[0]",
    ],
    activas: [1],
  },
};

const ALTO: Record<number, number> = { 1: 190, 2: 104 };
const SUPERIOR = 30;
const INFERIOR = 22;

function Histograma(props: {
  panel: () => PanelCorridas;
  ancho: () => number;
  alto: number;
  desde: () => number | undefined;
}) {
  const p = props.panel;
  const W = () => props.ancho();
  const bin = () => W() / p().eje.cuantas;
  const tope = () => Math.max(1, ...p().cubetas);
  const altura = (c: number) => (c / tope()) * props.alto;
  const base = () => SUPERIOR + props.alto;
  const ultima = () => p().ultima;
  const xMarca = (v: number) =>
    Math.max(0, Math.min(W(), ((v - p().eje.desde) / p().eje.ancho) * bin()));
  const dorada = (k: number) => {
    const d = props.desde();
    return d !== undefined ? k >= d : k === ultima();
  };
  return (
    <svg
      role="img"
      aria-label={`${p().titulo}. ${p().cubetas.reduce((s, c) => s + c, 0)} corridas en la gráfica. ${p().nota ?? ""}`}
      viewBox={`0 0 ${W()} ${base() + INFERIOR}`}
      class="h-auto w-full text-foreground"
    >
      <For keyed={false} each={p().cubetas}>
        {(c, k) => (
          <rect
            x={k * bin() + 1}
            y={base() - altura(c())}
            width={Math.max(1, bin() - 2)}
            height={altura(c())}
            rx="3"
            class={[
              "transition-all duration-300",
              dorada(k) ? "fill-gold" : "fill-foreground/35",
            ]}
          />
        )}
      </For>
      <line
        x1={0}
        x2={W()}
        y1={base() + 0.5}
        y2={base() + 0.5}
        class="stroke-border"
      />
      <For keyed={false} each={p().etiquetas}>
        {(t, k) => (
          <Show when={t()}>
            <text
              x={Math.min(W() - t().length * 3.8, k * bin() + bin() / 2)}
              y={base() + 16}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {t()}
            </text>
          </Show>
        )}
      </For>
      <For keyed={false} each={p().marcas}>
        {(m) => {
          const largo = () => m().etiqueta.length * 7.4;
          const x = () =>
            Math.max(
              largo() / 2,
              Math.min(W() - largo() / 2, xMarca(m().valor)),
            );
          return (
            <g>
              <line
                x1={xMarca(m().valor)}
                x2={xMarca(m().valor)}
                y1={16}
                y2={base()}
                stroke-dasharray="3 3"
                class="stroke-foreground"
              />
              <text
                x={x()}
                y={12}
                text-anchor="middle"
                class="fill-current text-[12px] font-semibold"
              >
                {m().etiqueta}
              </text>
            </g>
          );
        }}
      </For>
      <Show when={ultima() !== undefined}>
        <Vuelo
          x={() => (ultima()! + 0.5) * bin()}
          y={() => base() - altura(p().cubetas[ultima()!] ?? 0) - 8}
        >
          <circle
            r="5"
            class="fill-gold stroke-background"
            stroke-width="1.5"
          />
        </Vuelo>
      </Show>
    </svg>
  );
}

function Cinta(props: { tiradas: readonly string[]; acierto: string }) {
  return (
    <div class="flex flex-wrap items-center gap-1">
      <span class="mr-1 type-caption text-muted-foreground">
        Última corrida
      </span>
      <For each={props.tiradas}>
        {(t) => (
          <span
            data-activa={t === props.acierto ? "" : undefined}
            class="escena-estacion flex size-7 items-center justify-center rounded-lg font-mono text-sm font-semibold"
          >
            {t}
          </span>
        )}
      </For>
    </div>
  );
}

const INICIAL_CAMPO: Record<Capitulo, string> = {
  moneda: String(SEMILLA_INICIAL),
  entradas: String(SEMILLA_INICIAL),
  costo: `1000, 500, ${SEMILLA_INICIAL}`,
  cola: `1000, 500, ${SEMILLA_INICIAL}`,
  duelo: `3, ${SEMILLA_INICIAL}`,
  rondas: String(SEMILLA_INICIAL),
  mezcla: String(SEMILLA_INICIAL),
};

const CAMPO: Record<Capitulo, { etiqueta: string; accion: string }> = {
  moneda: { etiqueta: "Semilla", accion: "Lanzar" },
  entradas: { etiqueta: "Semilla", accion: "Correr" },
  costo: { etiqueta: "n, k, semilla", accion: "Correr" },
  cola: { etiqueta: "n, k, semilla", accion: "Correr" },
  duelo: { etiqueta: "k miradas, semilla", accion: "Correr" },
  rondas: { etiqueta: "Semilla", accion: "Correr" },
  mezcla: { etiqueta: "Semilla", accion: "Correr" },
};

const EJEMPLOS_CAMPO: Record<Capitulo, { nombre: string; texto: string }[]> = {
  moneda: [
    { nombre: "Semilla 1", texto: "1" },
    { nombre: "Semilla 2", texto: "2" },
  ],
  entradas: [{ nombre: "Semilla 42", texto: "42" }],
  costo: [
    { nombre: "El mayor", texto: `1000, 1000, ${SEMILLA_INICIAL}` },
    { nombre: "n = 200", texto: `200, 100, ${SEMILLA_INICIAL}` },
  ],
  cola: [{ nombre: "Semilla 42", texto: "1000, 500, 42" }],
  duelo: [
    { nombre: "k = 1", texto: `1, ${SEMILLA_INICIAL}` },
    { nombre: "k = 6", texto: `6, ${SEMILLA_INICIAL}` },
  ],
  rondas: [{ nombre: "Semilla 42", texto: "42" }],
  mezcla: [{ nombre: "Semilla 42", texto: "42" }],
};

const ACIERTO: Partial<Record<Capitulo, string>> = { moneda: "C", duelo: "1" };

const puesto = (v: number) =>
  `${(v * 100).toFixed(1).replace(".", ",").replace(",0", "")} %`;

export default function EscenaCorridas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [semilla, setSemilla] = createSignal(SEMILLA_INICIAL);
  const [n, setN] = createSignal(1000);
  const [k, setK] = createSignal(c === "duelo" ? 3 : 500);
  const [entrada, setEntrada] = createSignal<TipoEntrada>("ordenado");
  const [caso, setCaso] = createSignal<CasoRondas>("una");
  const [modo, setModo] = createSignal<ModoMezcla>("ejecutar");
  const [corte, setCorte] = createSignal(c === "cola" ? 2 : 3);

  const trazar = (): PasoCorridas[] => {
    if (c === "moneda") return pasosMoneda(semilla());
    if (c === "entradas") return pasosEntradas(entrada(), semilla());
    if (c === "costo") return pasosCosto(n(), k(), semilla());
    if (c === "cola") return pasosCola(n(), k(), semilla());
    if (c === "duelo") return pasosDuelo(k(), semilla());
    if (c === "rondas") return pasosRondas(caso(), semilla());
    return pasosMezcla(modo(), semilla());
  };
  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const alto = () => ALTO[paso().paneles.length] ?? 104;

  const opciones = () => {
    if (c === "entradas") return ENTRADAS;
    if (c === "rondas") return CASOS_RONDAS;
    if (c === "mezcla") return MODOS_MEZCLA;
    return undefined;
  };
  const elegida = () =>
    c === "entradas" ? entrada() : c === "rondas" ? caso() : modo();
  const elegir = (id: string) => {
    if (c === "entradas") setEntrada(id as TipoEntrada);
    else if (c === "rondas") setCaso(id as CasoRondas);
    else setModo(id as ModoMezcla);
    flush();
    r.cargar(trazar());
  };

  const enviar = (texto: string) => {
    if (c === "costo" || c === "cola") {
      const l = leerNumeros(texto, {
        min: 0,
        max: 999999,
        largoMin: 3,
        largoMax: 3,
      });
      if (!l.ok) return setError("Escribe tres números: n, k y la semilla.");
      const [nuevoN, nuevoK, s] = l.valores as [number, number, number];
      if (nuevoN < 10 || nuevoN > 2000) return setError("n va de 10 a 2000.");
      if (nuevoK < 1 || nuevoK > nuevoN)
        return setError(`k va de 1 a ${nuevoN}.`);
      setError("");
      setN(nuevoN);
      setK(nuevoK);
      setSemilla(s);
      flush();
      return r.cargar(trazar());
    }
    if (c === "duelo") {
      const l = leerNumeros(texto, {
        min: 0,
        max: 999999,
        largoMin: 2,
        largoMax: 2,
      });
      if (!l.ok) return setError("Escribe k y la semilla.");
      const [nuevoK, s] = l.valores as [number, number];
      if (nuevoK < 1 || nuevoK > 9) return setError("k va de 1 a 9.");
      setError("");
      setK(nuevoK);
      setSemilla(s);
      flush();
      return r.cargar(trazar());
    }
    const l = leerSemilla(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setSemilla(l.valores[0]!);
    flush();
    r.cargar(trazar());
  };

  const media = createMemo(() => {
    const v = paso().valores;
    return v.reduce((s, x) => s + x, 0) / v.length;
  });
  const umbral = () => (c === "cola" ? corte() * media() : corte());
  const medido = () => fraccionCola(paso().valores, umbral());
  const conControl = () => c === "cola" || c === "rondas";
  const desde = (panel: PanelCorridas) =>
    conControl()
      ? umbral() >= panel.eje.desde + panel.eje.ancho * panel.eje.cuantas
        ? panel.eje.cuantas
        : cubetaDe(umbral(), panel.eje) + 1
      : undefined;
  const tope = () =>
    c === "cola"
      ? `≤ ${puesto(1 / corte())}`
      : corte() > 12
        ? `≤ 1/2^${corte()}`
        : `≤ ${puesto(0.5 ** corte())}`;
  const lecturaControl = () => {
    if (c === "cola")
      return `Por encima de ${corte().toString().replace(".", ",")} veces la media hay ${Math.round(medido() * paso().valores.length)} de ${paso().valores.length} corridas: ${puesto(medido())}. Markov solo garantiza ${tope()}.`;
    if (caso() === "bien")
      return `Con ${corte()} rondas dice verdadero siempre, y acierta: C es correcta.`;
    return `Con k = ${corte()} rondas se escapan ${Math.round(medido() * paso().valores.length)} de ${paso().valores.length}: ${puesto(medido())}. La cota es 1 entre ${cifra(2 ** corte())}.`;
  };

  const lineas = () =>
    CODIGO[c].lineas.map((texto, l) => ({
      texto,
      activa: !r.espera() && CODIGO[c].activas.includes(l),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={opciones()}>
        <div
          role="group"
          aria-label="Qué se corre"
          class="flex flex-wrap gap-2"
        >
          <For each={opciones()}>
            {(o) => (
              <button
                type="button"
                aria-pressed={elegida() === o.id ? "true" : "false"}
                class={elegida() === o.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(o.id)}
              >
                {o.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <For keyed={false} each={paso().paneles}>
        {(panel) => (
          <div class="flex flex-col gap-1">
            <div class="flex flex-wrap items-baseline justify-between gap-x-3">
              <span class="type-label font-semibold">{panel().titulo}</span>
              <Show when={panel().nota}>
                <span class="type-caption text-muted-foreground">
                  {panel().nota}
                </span>
              </Show>
            </div>
            <Histograma
              panel={panel}
              ancho={W}
              alto={alto()}
              desde={() => desde(panel())}
            />
            <Show when={panel().cinta}>
              <Cinta tiradas={panel().cinta!} acierto={ACIERTO[c] ?? ""} />
            </Show>
          </div>
        )}
      </For>

      <Show when={conControl()}>
        <Control
          nombre={c === "cola" ? "c, veces" : "k, rondas"}
          min={1}
          max={c === "cola" ? 10 : 30}
          paso={c === "cola" ? 0.5 : 1}
          valor={corte}
          texto={() => corte().toString().replace(".", ",")}
          alCambiar={setCorte}
        />
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato nombre="Medido" valor={puesto(medido())} activa />
          <Dato nombre="Cota" valor={tope()} />
        </div>
      </Show>

      <CampoDatos
        etiqueta={CAMPO[c].etiqueta}
        inicial={INICIAL_CAMPO[c]}
        accion={CAMPO[c].accion}
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_CAMPO[c]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={conControl() && !r.espera()}>
          <p class="m-0 type-body">{lecturaControl()}</p>
        </Show>
      </Lateral>
    </div>
  );
}
