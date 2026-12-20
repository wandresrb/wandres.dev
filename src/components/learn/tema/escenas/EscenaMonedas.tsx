/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import {
  leerMonedas,
  leerSistema,
  trazarCambio,
  trazarTabla,
  type PasoCambio,
  type PasoTabla,
} from "@lib/study/escenas/voraces";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { CLASE_RAIZ, MARGEN, NOTA } from "./voraces-partes";

export type Capitulo = "caja" | "cambio" | "tabla" | "tope";

type Linea = { texto: string; claves?: readonly string[] };

const CODIGO_CAMBIO: Linea[] = [
  { texto: "función cambio(monedas, cantidad):" },
  { texto: "    usadas ← lista vacía", claves: ["inicio"] },
  { texto: "    mientras cantidad > 0:", claves: ["toma"] },
  { texto: "        m ← la moneda mayor que quepa", claves: ["toma"] },
  { texto: "        agregar m a usadas", claves: ["toma"] },
  { texto: "        cantidad ← cantidad − m", claves: ["toma"] },
  { texto: "    devolver usadas", claves: ["duda", "exacta"] },
];

const CODIGO_TABLA: Linea[] = [
  { texto: "función primer_contraejemplo(monedas):" },
  { texto: "    tope ← suma de las dos monedas mayores", claves: ["inicio"] },
  { texto: "    mejor[0] ← 0", claves: ["inicio"] },
  { texto: "    para c desde 1 hasta tope:", claves: ["mira"] },
  {
    texto:
      "        mejor[c] ← el menor mejor[c − m] + 1, para cada moneda m ≤ c",
    claves: ["mira", "celda"],
  },
  { texto: "        si voraz(c) ≠ mejor[c]: devolver c", claves: ["celda"] },
  { texto: "    devolver nada", claves: ["fin"] },
];

const INICIAL_CAMBIO: Record<"caja" | "cambio", string> = {
  caja: "1, 5, 10, 25: 41",
  cambio: "1, 7, 10: 14",
};

const EJEMPLOS_CAMBIO: Record<
  "caja" | "cambio",
  { nombre: string; texto: string }[]
> = {
  caja: [
    { nombre: "18 con 1, 2 y 5", texto: "1, 2, 5: 18" },
    { nombre: "58 con 1, 5, 10 y 25", texto: "1, 5, 10, 25: 58" },
  ],
  cambio: [
    { nombre: "1, 5, 10 y 25", texto: "1, 5, 10, 25: 30" },
    { nombre: "1, 3 y 4", texto: "1, 3, 4: 6" },
    { nombre: "15 con 1, 7 y 10", texto: "1, 7, 10: 15" },
  ],
};

const Y_REGLA = 62;
const Y_TABLA = 148;
const ALTO_PIEZA = 44;
const ALTO_CAMBIO = Y_TABLA + ALTO_PIEZA + 10;

function FilaMonedas(props: {
  y: number;
  titulo: string;
  usadas: () => readonly number[];
  puestas: () => number;
  cantidad: () => number;
  unidad: () => number;
  lienzo: () => number;
}) {
  const lista = createMemo(() => props.usadas());
  const colocadas = createMemo(() => {
    let x = 0;
    return lista().map((m) => {
      const inicio = x;
      x += m;
      return { m, inicio };
    });
  });
  const cubierto = () =>
    props
      .usadas()
      .slice(0, props.puestas())
      .reduce((s, m) => s + m, 0);
  const falta = () => props.cantidad() - cubierto();
  const xDe = (v: number) => MARGEN + v * props.unidad();
  return (
    <g>
      <text
        x={MARGEN}
        y={props.y - 10}
        class="fill-muted-foreground text-[12px]"
      >
        {props.titulo}
      </text>
      <text
        x={props.lienzo() - MARGEN}
        y={props.y - 10}
        text-anchor="end"
        class="fill-foreground font-mono text-[13px] font-semibold"
      >
        {props.puestas() > 0 ? props.puestas() : ""}
      </text>
      <rect
        x={xDe(0)}
        y={props.y}
        width={props.cantidad() * props.unidad()}
        height={ALTO_PIEZA}
        rx="8"
        stroke-dasharray="4 4"
        class="fill-none stroke-border"
      />
      <Show when={falta() > 0 && falta() * props.unidad() >= 64}>
        <text
          x={xDe(cubierto()) + (falta() * props.unidad()) / 2}
          y={props.y + ALTO_PIEZA / 2}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-muted-foreground text-[12px]"
        >
          faltan {falta()}
        </text>
      </Show>
      <For each={colocadas()}>
        {(c, k) => {
          const puesta = () => k() < props.puestas();
          const ancho = () => Math.max(3, c.m * props.unidad() - 2);
          return (
            <Vuelo
              x={() => xDe(c.inicio)}
              y={() => (puesta() ? props.y : props.y - 30)}
              class={[
                "transition-opacity duration-300",
                { "opacity-0": !puesta() },
              ]}
            >
              <rect
                width={ancho()}
                height={ALTO_PIEZA}
                rx="8"
                stroke-width="1.5"
                data-foco={k() === props.puestas() - 1 ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <Show when={ancho() >= 18}>
                <text
                  x={ancho() / 2}
                  y={ALTO_PIEZA / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {c.m}
                </text>
              </Show>
            </Vuelo>
          );
        }}
      </For>
    </g>
  );
}

function Cambio(props: { capitulo: "caja" | "cambio" }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const preguntar = props.capitulo === "cambio";
  const primero = leerMonedas(INICIAL_CAMBIO[props.capitulo]);
  const r = usarPasos<PasoCambio>(
    () => raiz,
    () =>
      primero.ok
        ? trazarCambio(primero.monedas, primero.cantidad, preguntar)
        : [],
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const unidad = () => (lienzo() - 2 * MARGEN) / paso().cantidad;
  const enviar = (texto: string) => {
    const l = leerMonedas(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarCambio(l.monedas, l.cantidad, preguntar));
  };
  const lineas = () =>
    CODIGO_CAMBIO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.claves?.includes(paso().linea) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Por pagar"
          valor={String(paso().resto)}
          activa={paso().linea === "toma"}
        />
        <Dato nombre="Monedas de la regla" valor={String(paso().voraz)} />
        <Dato
          nombre="Monedas de la tabla"
          valor={paso().exacta ? String(paso().deLaTabla.length) : "·"}
          activa={paso().exacta}
        />
      </div>

      <svg
        role="img"
        aria-label={`Pagar ${paso().cantidad}. La regla lleva ${paso().voraz} monedas y faltan ${paso().resto}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_CAMBIO}`}
        class="h-auto w-full text-foreground"
      >
        <text
          x={lienzo() / 2}
          y={16}
          text-anchor="middle"
          class="fill-foreground font-mono text-[13px] font-semibold"
        >
          Hay que pagar {paso().cantidad}
        </text>
        <FilaMonedas
          y={Y_REGLA}
          titulo="La moneda mayor"
          usadas={() => paso().deLaRegla}
          puestas={() => paso().voraz}
          cantidad={() => paso().cantidad}
          unidad={unidad}
          lienzo={lienzo}
        />
        <FilaMonedas
          y={Y_TABLA}
          titulo="Lo mejor posible"
          usadas={() => paso().deLaTabla}
          puestas={() => (paso().exacta ? paso().deLaTabla.length : 0)}
          cantidad={() => paso().cantidad}
          unidad={unidad}
          lienzo={lienzo}
        />
      </svg>

      <p class={NOTA}>
        El ancho de cada moneda es lo que vale. A la derecha, cuántas van.
      </p>

      <CampoDatos
        etiqueta="Monedas, dos puntos, y la cantidad"
        inicial={INICIAL_CAMBIO[props.capitulo]}
        accion="Pagar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_CAMBIO[props.capitulo]}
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

const CELDA = 40;
const ALTO_CELDA = 58;
const HOLGURA = 4;

function Tabla(props: { capitulo: "tabla" | "tope" }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const inicial = props.capitulo === "tabla" ? "1, 7, 10" : "1, 5, 10, 25";
  const primero = leerSistema(inicial);
  const r = usarPasos<PasoTabla>(
    () => raiz,
    () => (primero.ok ? trazarTabla(primero.monedas) : []),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const columnas = () =>
    Math.min(
      16,
      Math.floor((lienzo() - 2 * MARGEN + HOLGURA) / (CELDA + HOLGURA)),
    );
  const celdas = createMemo(() =>
    Array.from({ length: paso().tope + 1 }, (_, c) => c),
  );
  const filas = () => Math.ceil(celdas().length / columnas());
  const alto = () => filas() * (ALTO_CELDA + HOLGURA) + 12;
  const x0 = () => (lienzo() - (columnas() * (CELDA + HOLGURA) - HOLGURA)) / 2;
  const xDe = (c: number) => x0() + (c % columnas()) * (CELDA + HOLGURA);
  const yDe = (c: number) =>
    6 + Math.floor(c / columnas()) * (ALTO_CELDA + HOLGURA);
  const curva = (de: number, a: number) => {
    const x1 = xDe(de) + CELDA / 2;
    const y1 = yDe(de) + 4;
    const x2 = xDe(a) + CELDA / 2;
    const y2 = yDe(a) + ALTO_CELDA - 6;
    const cx = (x1 + x2) / 2;
    const cy = Math.min(y1, y2) - 8;
    return `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`;
  };
  const oculto = () => Boolean(r.espera());
  const enviar = (texto: string) => {
    const l = leerSistema(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarTabla(l.monedas));
  };
  const lineas = () =>
    CODIGO_TABLA.map((l) => ({
      texto: l.texto,
      activa: !oculto() && (l.claves?.includes(paso().linea) ?? false),
    }));
  const origen = (c: number) =>
    paso().opciones?.some((o) => o.desde === c) ?? false;

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Monedas" valor={paso().monedas.join(", ")} />
        <Dato nombre="Revisar hasta" valor={String(paso().tope)} />
      </div>

      <svg
        role="img"
        aria-label={`Tabla de 0 a ${paso().tope}, llena hasta ${paso().hasta}.${paso().diferencia === undefined ? "" : ` La regla difiere en ${paso().diferencia}.`}`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={celdas()}>
          {(c) => {
            const lleno = () => c <= paso().hasta;
            const distinta = () => paso().diferencia === c;
            return (
              <g
                transform={`translate(${xDe(c)} ${yDe(c)})`}
                class={lleno() || paso().foco === c ? "" : "opacity-50"}
              >
                <rect
                  width={CELDA}
                  height={ALTO_CELDA}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={paso().foco === c ? "" : undefined}
                  data-elegible={origen(c) ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show when={distinta()}>
                  <rect
                    width={CELDA}
                    height={ALTO_CELDA}
                    rx="8"
                    stroke-width="2"
                    stroke-dasharray="4 3"
                    class="fill-none stroke-destructive"
                  />
                </Show>
                <text
                  x={CELDA / 2}
                  y={13}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[11px]"
                >
                  {c}
                </text>
                <Show when={lleno()}>
                  <text
                    x={CELDA / 2}
                    y={34}
                    text-anchor="middle"
                    class="fill-current font-mono text-[17px] font-semibold"
                  >
                    {paso().mejor[c]}
                  </text>
                  <text
                    x={CELDA / 2}
                    y={50}
                    text-anchor="middle"
                    class={[
                      "font-mono text-[11px]",
                      distinta()
                        ? "fill-destructive font-semibold"
                        : "fill-muted-foreground",
                    ]}
                  >
                    {distinta() ? "≠ " : ""}
                    {paso().regla[c]}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <Show when={paso().foco !== undefined}>
          <For each={paso().opciones ?? []}>
            {(o) => (
              <path
                d={curva(paso().foco!, o.desde)}
                fill="none"
                stroke-width={
                  !oculto() && o.moneda === paso().deLaTabla ? 2.5 : 1.5
                }
                stroke-dasharray={
                  o.moneda === paso().deLaRegla ? "5 4" : undefined
                }
                class={
                  !oculto() && o.moneda === paso().deLaTabla
                    ? "stroke-gold"
                    : "stroke-muted-foreground"
                }
              />
            )}
          </For>
        </Show>
      </svg>

      <Show when={paso().opciones}>
        {(opciones) => (
          <div class="flex flex-wrap items-stretch gap-2">
            <For each={opciones()}>
              {(o) => (
                <Dato
                  nombre={`Una de ${o.moneda}${o.moneda === paso().deLaRegla ? ": la regla" : ""}`}
                  valor={
                    oculto()
                      ? `${paso().mejor[o.desde]} + 1`
                      : `${paso().mejor[o.desde]} + 1 = ${o.total}`
                  }
                  activa={!oculto() && o.moneda === paso().deLaTabla}
                />
              )}
            </For>
          </div>
        )}
      </Show>

      <p class={NOTA}>
        En cada casilla: arriba la cantidad, en medio mejor[c] y abajo las
        monedas de la regla. El trazo discontinuo es lo único que mira la regla.
      </p>

      <CampoDatos
        etiqueta="Tus monedas"
        inicial={inicial}
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "1, 7, 10", texto: "1, 7, 10" },
          { nombre: "1, 5, 10, 25", texto: "1, 5, 10, 25" },
          { nombre: "1, 3, 4", texto: "1, 3, 4" },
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

export default function EscenaMonedas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Show
      when={c === "caja" || c === "cambio"}
      fallback={<Tabla capitulo={c as "tabla" | "tope"} />}
    >
      <Cambio capitulo={c as "caja" | "cambio"} />
    </Show>
  );
}
