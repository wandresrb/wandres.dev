/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import {
  aplicar,
  empezarPlan,
  fmt,
  jugadas,
  planes,
  tablaDistancia,
  trazarPosiciones,
  type Op,
  type Pieza,
  type Plan,
} from "@lib/study/escenas/distancia-de-edicion";
import { leerPalabras } from "@lib/study/escenas/programacion-dinamica";
import { DISCRETO, BOTON, Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  usarAncho,
  usarPasos,
  usarSinPasos,
  Vuelo,
} from "./alg-pasos";
import { Rejilla, usarGeometria } from "./edicion-partes";
import { lineasDe } from "./rec-partes";

export type Capitulo = "posiciones" | "mano" | "mapa";

const LETRAS = 7;

const leer = (texto: string) => leerPalabras(texto, 2, LETRAS);

const CODIGO_POSICIONES = [
  { texto: "función diferencias(a, b):" },
  { texto: "    cuenta ← 0", clave: "inicio" },
  { texto: "    para k desde 0 hasta mayor(n, m) − 1:" },
  { texto: "        si a[k] ≠ b[k]:", clave: "compara" },
  { texto: "            cuenta ← cuenta + 1", clave: "cuenta" },
  { texto: "    devolver cuenta", clave: "fin" },
];

const CODIGO_PLAN = [
  { texto: "función convertir(a, b):" },
  { texto: "    i ← 0" },
  { texto: "    j ← 0" },
  { texto: "    mientras falten letras:" },
  { texto: "        copiar a[i]: i ← i + 1, j ← j + 1  # 0", clave: "copiar" },
  { texto: "        sustituir: i ← i + 1, j ← j + 1  # 1", clave: "sustituir" },
  { texto: "        borrar a[i]: i ← i + 1  # 1", clave: "borrar" },
  { texto: "        insertar b[j]: j ← j + 1  # 1", clave: "insertar" },
];

const ALTO_FILA = 48;
const Y_ARRIBA = 8;
const Y_ABAJO = 66;
const ALTO_POSICIONES = 152;

function Posiciones() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarPosiciones("marco", "arco"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const celda = () => Math.min(56, lienzo() / paso().ancho);
  const x0 = () => (lienzo() - celda() * paso().ancho) / 2;
  const xDe = (k: number) => x0() + Math.max(0, k) * celda();
  const fuente = () => (celda() >= 30 ? "text-[20px]" : "text-[15px]");
  const indices = (s: () => string) =>
    createMemo(() => Array.from({ length: s().length }, (_, k) => k));
  const deA = indices(() => paso().a);
  const deB = indices(() => paso().b);

  const Letra = (p: {
    y: number;
    letra: () => string | undefined;
    columna: () => number;
  }) => (
    <Vuelo x={() => xDe(p.columna()) + 2} y={() => p.y}>
      <rect
        width={celda() - 4}
        height={ALTO_FILA}
        rx="10"
        stroke-width="1.5"
        data-foco={paso().foco === p.columna() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={(celda() - 4) / 2}
        y={ALTO_FILA / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={["fill-current font-mono font-semibold", fuente()]}
      >
        {p.letra()}
      </text>
    </Vuelo>
  );

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarPosiciones(l.palabras[0]!, l.palabras[1]!));
  };
  const alineada = () => paso().fase === "alineada";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Diferencias por posición"
          valor={alineada() ? "·" : String(paso().diferencias)}
        />
        <Dato
          nombre="Operaciones que bastan"
          valor={alineada() ? String(paso().diferencias) : "?"}
          activa={alineada()}
        />
      </div>

      <svg
        role="img"
        aria-label={`${paso().a} sobre ${paso().b}, en ${paso().columnas.length} columnas. Diferencias: ${paso().diferencias}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_POSICIONES}`}
        class="h-auto w-full text-foreground"
      >
        <For each={paso().columnas}>
          {(c, k) => (
            <g>
              <Show when={c.arriba === undefined}>
                <rect
                  x={xDe(k()) + 2}
                  y={Y_ARRIBA}
                  width={celda() - 4}
                  height={ALTO_FILA}
                  rx="10"
                  stroke-dasharray="4 3"
                  class="fill-none stroke-border"
                />
              </Show>
              <Show when={c.abajo === undefined}>
                <rect
                  x={xDe(k()) + 2}
                  y={Y_ABAJO}
                  width={celda() - 4}
                  height={ALTO_FILA}
                  rx="10"
                  stroke-dasharray="4 3"
                  class="fill-none stroke-border"
                />
              </Show>
              <Show when={k() < paso().vistas}>
                <text
                  x={xDe(k()) + celda() / 2}
                  y={136}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "font-mono text-[18px] font-semibold",
                    c.op === "copiar"
                      ? "fill-muted-foreground"
                      : "fill-foreground",
                  ]}
                >
                  {c.op === "copiar" ? "=" : "≠"}
                </text>
              </Show>
            </g>
          )}
        </For>
        <For each={deA()}>
          {(k) => (
            <Letra
              y={Y_ARRIBA}
              letra={() => paso().a[k]}
              columna={() => paso().columnas.findIndex((c) => c.arriba === k)}
            />
          )}
        </For>
        <For each={deB()}>
          {(k) => (
            <Letra
              y={Y_ABAJO}
              letra={() => paso().b[k]}
              columna={() => paso().columnas.findIndex((c) => c.abajo === k)}
            />
          )}
        </For>
      </svg>

      <CampoDatos
        etiqueta={`Tus dos palabras, hasta ${LETRAS} letras cada una`}
        inicial="marco, arco"
        accion="Comparar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "casa, asas", texto: "casa, asas" },
          { nombre: "gato, pato", texto: "gato, pato" },
          { nombre: "sol, soles", texto: "sol, soles" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          lineasDe(CODIGO_POSICIONES, paso().linea, Boolean(r.espera()))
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

const ALTO_FICHA = 44;
const Y_META = 20;
const Y_AHORA = 92;
const ALTO_MANO = 158;

function Mano(props: { mapa: boolean }) {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const [plan, setPlan] = createSignal<Plan>(empezarPlan("casa", "asas"));
  const [antes, setAntes] = createSignal<readonly Plan[]>([]);
  const [error, setError] = createSignal("");
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const d = createMemo(() => tablaDistancia(plan().a, plan().b));
  const n = () => plan().a.length;
  const m = () => plan().b.length;
  const geo = usarGeometria(
    ancho,
    () => n() + 1,
    () => m() + 1,
  );
  const fin = () => plan().i === n() && plan().j === m();
  const minimo = () => d()[n()]![m()]!;
  const minimoAqui = () => d()[plan().i]![plan().j]!;
  const celda = () =>
    Math.min(52, lienzo() / Math.max(m(), plan().piezas.length, n()));
  const fuente = () => (celda() >= 30 ? "text-[18px]" : "text-[14px]");
  const xFila = (largo: number, k: number) =>
    (lienzo() - celda() * largo) / 2 + k * celda();
  const hechas = () => plan().piezas.length - (n() - plan().i);
  const fichas = new Map<string, Pieza>();
  const piezas = createMemo(() =>
    plan().piezas.map((p) => {
      const k = `${p.id}${p.letra}`;
      if (!fichas.has(k)) fichas.set(k, p);
      return fichas.get(k)!;
    }),
  );
  const indicesMeta = createMemo(() =>
    Array.from({ length: m() }, (_, k) => k),
  );

  const jugar = (op: Op) => {
    setAntes([...antes(), plan()]);
    setPlan(aplicar(plan(), op));
  };
  const deshacer = () => {
    const lista = antes();
    if (lista.length === 0) return;
    setPlan(lista.at(-1)!);
    setAntes(lista.slice(0, -1));
  };
  const empezar = (a = plan().a, b = plan().b) => {
    setPlan(empezarPlan(a, b));
    setAntes([]);
  };
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    empezar(l.palabras[0]!, l.palabras[1]!);
  };

  const relato = () => {
    const p = plan();
    if (fin())
      return p.costo === minimo()
        ? `Llegaste con ${fmt(p.costo)}. No se puede con menos: esa es la distancia entre ${p.a} y ${p.b}.`
        : `Llegaste con ${fmt(p.costo)}, y se puede con ${fmt(minimo())}. Deshaz y prueba otro plan.`;
    if (p.operaciones === 0)
      return props.mapa
        ? `Cada celda ya tiene su mínimo. Tus operaciones mueven el punto: bajar borra, ir a la derecha inserta y la diagonal copia o sustituye.`
        : `Convierte ${p.a} en ${p.b}, de izquierda a derecha. Copiar una letra igual no cuesta nada; las demás operaciones cuestan 1.`;
    if (props.mapa)
      return p.costo === minimoAqui()
        ? `Estás en d[${p.i}][${p.j}]: llevas ${fmt(p.costo)}, justo su mínimo.`
        : `Estás en d[${p.i}][${p.j}]: llevas ${fmt(p.costo)} y el mínimo aquí es ${fmt(minimoAqui())}. Ese exceso ya no se recupera.`;
    return `Ahora dice ${p.ahora}. Llevas ${fmt(p.costo)}.`;
  };

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Te ha costado"
          valor={fmt(plan().costo)}
          activa={fin() && plan().costo === minimo()}
        />
        <Show
          when={props.mapa}
          fallback={
            <Dato
              nombre="Planes posibles"
              valor={planes(n(), m()).toLocaleString("es")}
            />
          }
        >
          <Dato nombre="Mínimo en esta celda" valor={fmt(minimoAqui())} />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Meta: ${plan().b}. Ahora: ${plan().ahora}. Faltan ${n() - plan().i} letras por leer de ${plan().a}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_MANO}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={12} class="fill-muted-foreground text-[12px]">
          Meta
        </text>
        <text x={0} y={84} class="fill-muted-foreground text-[12px]">
          Ahora
        </text>
        <For each={indicesMeta()}>
          {(k) => (
            <g>
              <rect
                x={xFila(m(), k) + 2}
                y={Y_META}
                width={celda() - 4}
                height={ALTO_FICHA}
                rx="10"
                stroke-width="1.5"
                data-foco={k === plan().j ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={xFila(m(), k) + celda() / 2}
                y={Y_META + ALTO_FICHA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class={["fill-current font-mono font-semibold", fuente()]}
              >
                {plan().b[k]}
              </text>
            </g>
          )}
        </For>
        <For each={piezas()}>
          {(p, k) => (
            <Vuelo
              x={() => xFila(plan().piezas.length, k()) + 2}
              y={() => Y_AHORA}
            >
              <rect
                width={celda() - 4}
                height={ALTO_FICHA}
                rx="10"
                stroke-width="1.5"
                data-foco={k() === hechas() ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={(celda() - 4) / 2}
                y={ALTO_FICHA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "font-mono font-semibold",
                  fuente(),
                  k() < hechas() ? "fill-foreground" : "fill-muted-foreground",
                ]}
              >
                {p.letra}
              </text>
            </Vuelo>
          )}
        </For>
        <rect
          x={xFila(plan().piezas.length, 0) + 2}
          y={Y_AHORA + ALTO_FICHA + 6}
          width={Math.max(0, celda() * hechas() - 4)}
          height={6}
          rx="3"
          class="fill-gold transition-[width] duration-300"
        />
      </svg>

      <Show when={props.mapa}>
        <Rejilla
          a={() => plan().a}
          b={() => plan().b}
          t={d}
          geo={geo}
          celda={() => [plan().i, plan().j]}
          camino={() => plan().camino}
          etiqueta={() =>
            `Tabla de ${plan().a} y ${plan().b}. El camino va por ${plan().camino.length} celdas y cuesta ${fmt(plan().costo)}.`
          }
        />
      </Show>

      <div role="group" aria-label="Operaciones" class="flex flex-wrap gap-2">
        <For each={jugadas(plan())}>
          {(j) => (
            <button type="button" class={BOTON} onClick={() => jugar(j.op)}>
              {j.texto}
            </button>
          )}
        </For>
        <button
          type="button"
          class={DISCRETO}
          disabled={antes().length === 0}
          onClick={deshacer}
        >
          Deshacer
        </button>
        <button type="button" class={DISCRETO} onClick={() => empezar()}>
          Empezar de nuevo
        </button>
      </div>

      <p class="m-0 type-caption text-muted-foreground">
        La franja dorada marca lo ya convertido. El resto todavía es de{" "}
        {plan().a}.
      </p>

      <CampoDatos
        etiqueta={`Tus dos palabras, hasta ${LETRAS} letras cada una`}
        inicial="casa, asas"
        accion="Empezar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "marco, arco", texto: "marco, arco" },
          { nombre: "sol, luna", texto: "sol, luna" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(CODIGO_PLAN, plan().ultima, false)}
      >
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{relato()}</p>
        </div>
      </Lateral>
    </div>
  );
}

export default function EscenaAlineacion(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo !== "posiciones"} fallback={<Posiciones />}>
      <Mano mapa={props.capitulo === "mapa"} />
    </Show>
  );
}
