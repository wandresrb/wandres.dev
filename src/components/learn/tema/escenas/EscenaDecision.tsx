/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  LETRAS,
  NOMBRE_METODO,
  construirArbol,
  leerDistintos,
  minimoComparaciones,
  nombreOrden,
  trazarHechos,
  trazarOrdenes,
  trazarPresupuesto,
  trazarRecorrido,
  type ArbolDecision,
  type Metodo,
  type Monton,
  type NodoDecision,
  type PasoDecision,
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

export type Capitulo =
  "ordenes" | "cuatro" | "dos" | "arbol" | "hechos" | "cualquiera";

const INICIAL: Record<Capitulo, string> = {
  ordenes: "7, 2, 5",
  cuatro: "3, 1, 4, 2",
  dos: "3, 2",
  arbol: "7, 2, 5",
  hechos: "7, 2, 5",
  cualquiera: "3, 1, 4, 2",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  ordenes: [
    { nombre: "Ya ordenados", texto: "1, 2, 3" },
    { nombre: "Al revés", texto: "3, 2, 1" },
  ],
  cuatro: [
    { nombre: "Ya ordenados", texto: "1, 2, 3, 4" },
    { nombre: "Al revés", texto: "4, 3, 2, 1" },
  ],
  dos: [
    { nombre: "3 valores, 3 comparaciones", texto: "3, 3" },
    { nombre: "4 valores, 4 comparaciones", texto: "4, 4" },
    { nombre: "4 valores, 6 comparaciones", texto: "4, 6" },
  ],
  arbol: [
    { nombre: "Ya ordenados", texto: "1, 2, 3" },
    { nombre: "Al revés", texto: "3, 2, 1" },
  ],
  hechos: [
    { nombre: "Dos valores", texto: "2, 1" },
    { nombre: "Cuatro valores", texto: "3, 1, 4, 2" },
  ],
  cualquiera: [
    { nombre: "Tres valores", texto: "7, 2, 5" },
    { nombre: "Dos valores", texto: "2, 1" },
  ],
};

type Fase = PasoDecision["fase"];
type Linea = { texto: string; fases?: readonly Fase[] };

const AVERIGUAR: Linea[] = [
  { texto: "función averiguar_orden(valores):", fases: ["inicio"] },
  { texto: "    en_pie ← todos los órdenes", fases: ["inicio"] },
  { texto: "    mientras quede más de uno:" },
  { texto: "        x, y ← siguiente comparación", fases: ["compara"] },
  { texto: "        quitar los que no encajan", fases: ["responde"] },
  { texto: "    devolver el que queda", fases: ["hoja"] },
];

const PARTIR: Linea[] = [
  { texto: "función repartir(órdenes, h):" },
  { texto: "    montones ← [órdenes]", fases: ["inicio"] },
  { texto: "    repetir h veces:" },
  { texto: "        partir cada montón por x ≤ y", fases: ["corta"] },
  { texto: "    # un programa da una salida por montón" },
];

const RECORRER: Linea[] = [
  { texto: "función recorrer(nodo, valores):" },
  { texto: "    mientras nodo no sea hoja:" },
  { texto: "        si ¿x ≤ y? con estos valores:", fases: ["compara"] },
  { texto: "            nodo ← rama sí" },
  { texto: "        si no:" },
  { texto: "            nodo ← rama no" },
  { texto: "    devolver hoja", fases: ["hoja"] },
];

const HECHOS: Linea[] = [
  { texto: "hojas ≥ n!        # una por orden", fases: ["hojas"] },
  { texto: "peor caso = altura", fases: ["altura", "corto", "tuyo"] },
];

const INSERCION: Linea[] = [
  { texto: "función insercion(a):" },
  { texto: "    para i desde 1 hasta n − 1:" },
  { texto: "        clave ← a[i]" },
  { texto: "        j ← i − 1" },
  {
    texto: "        mientras j ≥ 0 y a[j] > clave:",
    fases: ["altura", "corto", "tuyo"],
  },
  { texto: "            a[j + 1] ← a[j]" },
  { texto: "            j ← j − 1" },
  { texto: "        a[j + 1] ← clave" },
];

const MEZCLA: Linea[] = [
  { texto: "función merge_sort(a):" },
  { texto: "    si longitud(a) < 2: devolver a" },
  { texto: "    i ← merge_sort(mitad izquierda)" },
  { texto: "    d ← merge_sort(mitad derecha)" },
  { texto: "    mientras queden en i y en d:" },
  { texto: "        si i[0] ≤ d[0]:", fases: ["altura", "corto", "tuyo"] },
  { texto: "            pasar i[0] a la salida" },
  { texto: "        si no: pasar d[0]" },
  { texto: "    añadir lo que sobre" },
];

const leerPresupuesto = (texto: string) => {
  const l = leerNumeros(texto, { min: 1, max: 6, largoMin: 2, largoMax: 2 });
  if (l.ok && (l.valores[0]! < 2 || l.valores[0]! > 4))
    return { ok: false as const, error: "n va de 2 a 4." };
  return l;
};

export default function EscenaDecision(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const conArbol = c === "arbol" || c === "hechos" || c === "cualquiera";
  const leer = c === "dos" ? leerPresupuesto : leerDistintos;
  const primero = leer(INICIAL[c]);
  const [valores, setValores] = createSignal<readonly number[]>(
    primero.ok ? primero.valores : [2, 1],
  );
  const [metodo, setMetodo] = createSignal<Metodo>("insercion");
  const [error, setError] = createSignal("");

  const trazar = (v: readonly number[]): PasoDecision[] => {
    if (c === "dos") return trazarPresupuesto(v[0]!, v[1]!);
    if (c === "arbol") return trazarRecorrido(v, "insercion");
    if (c === "hechos") return trazarHechos(v, "insercion");
    if (c === "cualquiera") return trazarHechos(v, metodo(), true);
    return trazarOrdenes(v);
  };
  const r = usarPasos(
    () => raiz,
    () => trazar(valores()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const n = () => (c === "dos" ? valores()[0]! : valores().length);
  const arbol = createMemo(() =>
    construirArbol(n(), c === "cualquiera" ? metodo() : "insercion"),
  );

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setValores(l.valores);
    r.cargar(trazar(l.valores));
  };
  const elegir = (m: Metodo) => {
    setMetodo(m);
    flush();
    r.cargar(trazar(valores()));
  };

  const codigo = (): readonly Linea[] => {
    if (c === "dos") return PARTIR;
    if (c === "arbol") return RECORRER;
    if (c === "hechos") return HECHOS;
    if (c === "cualquiera") return metodo() === "mezcla" ? MEZCLA : INSERCION;
    return AVERIGUAR;
  };
  const lineas = () =>
    codigo().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const nodoFoco = () => {
    const f = paso().foco;
    return f === undefined ? undefined : arbol().nodos[f];
  };
  const preguntaActual = () => {
    const x = nodoFoco();
    if (!x || x.orden) return x?.orden ? nombreOrden(x.orden) : "—";
    return `${LETRAS[x.x!]} ≤ ${LETRAS[x.y!]}`;
  };
  const tusValores = () =>
    valores()
      .map((v, k) => `${LETRAS[k]} = ${v}`)
      .join("   ");

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c !== "dos"}>
        <p class="m-0 font-mono text-sm whitespace-pre-wrap text-muted-foreground">
          {tusValores()}
        </p>
      </Show>

      <Show when={c === "cualquiera"}>
        <div role="group" aria-label="Algoritmo" class="flex flex-wrap gap-2">
          <For each={["insercion", "mezcla"] as const}>
            {(m) => (
              <button
                type="button"
                aria-pressed={metodo() === m ? "true" : "false"}
                class={metodo() === m ? PRINCIPAL : BOTON}
                onClick={() => elegir(m)}
              >
                {NOMBRE_METODO[m]}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={conArbol}
          fallback={
            <>
              <Dato
                nombre={c === "dos" ? "Órdenes" : "Órdenes en pie"}
                valor={String(paso().quedan)}
                activa={c !== "dos" && paso().fase === "responde"}
              />
              <Dato
                nombre="Comparaciones"
                valor={String(paso().comparaciones)}
              />
              <Show when={c === "dos"}>
                <Dato
                  nombre="Montones que caben"
                  valor={String(2 ** paso().comparaciones)}
                  activa={paso().fase === "corta"}
                />
              </Show>
            </>
          }
        >
          <Dato nombre="Hojas" valor={String(arbol().ordenes.length)} />
          <Dato
            nombre="Altura"
            valor={paso().fase === "hojas" ? "?" : String(arbol().altura)}
          />
          <Show
            when={c === "cualquiera"}
            fallback={
              <Dato
                nombre="Comparación actual"
                valor={preguntaActual()}
                activa={paso().fase === "compara"}
              />
            }
          >
            <Dato
              nombre="Mínimo posible"
              valor={String(minimoComparaciones(n()))}
              activa={paso().fase === "piso"}
            />
          </Show>
        </Show>
      </div>

      <Show
        when={conArbol}
        fallback={
          <Montones paso={paso} pasos={r.pasos} arbol={arbol} ancho={ancho} />
        }
      >
        <Arbol arbol={arbol} paso={paso} ancho={ancho} />
      </Show>

      <p class="m-0 type-caption text-muted-foreground">
        {conArbol
          ? arbol().n > 3
            ? "Cada círculo es una comparación y cada línea con letras, una hoja. Arriba baja «sí»; abajo, «no»."
            : "Cada caja de arriba es una comparación; cada hoja, un orden final."
          : "Cada ficha es un orden posible: «b c a» dice que b es el menor y a el mayor."}
      </p>

      <CampoDatos
        etiqueta={c === "dos" ? "n, comparaciones permitidas" : "Tus valores"}
        inicial={INICIAL[c]}
        accion={c === "dos" ? "Repartir" : "Ejecutar"}
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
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

const FICHA_ALTO = 28;
const HUECO = 4;
const MARGEN = 8;
const RUTULO = 22;
const ENTRE = 8;

interface Caja {
  x: number;
  y: number;
  w: number;
  h: number;
  rotulo: string;
  monton: Monton;
}

const rotuloDe = (m: Monton) =>
  m.dudoso ? `${m.nombre}: ${m.ordenes.length} juntos` : m.nombre;

function colocar(montones: readonly Monton[], ancho: number, ficha: number) {
  const cabenCols = Math.max(
    1,
    Math.floor((ancho - 2 * MARGEN + HUECO) / (ficha + HUECO)),
  );
  const cajas: Caja[] = [];
  const sitios = new Map<number, { x: number; y: number }>();
  let x = 0;
  let y = 0;
  let altoFila = 0;
  for (const m of montones) {
    const largo = m.ordenes.length;
    const cols = Math.min(
      cabenCols,
      largo <= 2 ? largo : Math.ceil(Math.sqrt(largo * 2)),
    );
    const filas = Math.ceil(largo / cols);
    const rotulo = rotuloDe(m);
    const w = Math.min(
      ancho,
      Math.max(
        cols * (ficha + HUECO) - HUECO + 2 * MARGEN,
        rotulo.length * 6.6 + 2 * MARGEN,
      ),
    );
    const h = RUTULO + filas * (FICHA_ALTO + HUECO) - HUECO + MARGEN;
    if (x > 0 && x + w > ancho) {
      x = 0;
      y += altoFila + ENTRE;
      altoFila = 0;
    }
    cajas.push({ x, y, w, h, rotulo, monton: m });
    m.ordenes.forEach((o, k) => {
      sitios.set(o, {
        x: x + MARGEN + (k % cols) * (ficha + HUECO),
        y: y + RUTULO + Math.floor(k / cols) * (FICHA_ALTO + HUECO),
      });
    });
    x += w + ENTRE;
    altoFila = Math.max(altoFila, h);
  }
  return { cajas, sitios, alto: y + altoFila };
}

function Montones(props: {
  paso: () => PasoDecision;
  pasos: () => PasoDecision[];
  arbol: () => ArbolDecision;
  ancho: () => number;
}) {
  const lienzo = () => props.ancho() - 40;
  const ficha = () => (props.arbol().n > 3 ? 58 : 46);
  const plano = createMemo(() =>
    colocar(props.paso().montones, lienzo(), ficha()),
  );
  const alto = createMemo(() =>
    Math.max(
      ...props.pasos().map((p) => colocar(p.montones, lienzo(), ficha()).alto),
    ),
  );
  const ids = createMemo(() => props.arbol().ordenes.map((_, k) => k));
  const apagada = (o: number) =>
    props.paso().montones.some((m) => m.apagado && m.ordenes.includes(o));
  const dudosa = (o: number) =>
    props.paso().montones.some((m) => m.dudoso && m.ordenes.includes(o));
  const ganadora = () => props.paso().fase === "hoja";

  return (
    <svg
      role="img"
      aria-label={`${props.paso().montones.length} montones de órdenes: ${props
        .paso()
        .montones.map((m) => `${m.nombre}, ${m.ordenes.length}`)
        .join("; ")}.`}
      viewBox={`0 0 ${lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={plano().cajas}>
        {(c) => (
          <g class={c.monton.apagado ? "opacity-50" : undefined}>
            <rect
              x={c.x + 0.75}
              y={c.y + 0.75}
              width={c.w - 1.5}
              height={c.h - 1.5}
              rx="10"
              stroke-width={c.monton.dudoso ? 2 : 1}
              stroke-dasharray={c.monton.dudoso ? "5 4" : undefined}
              class={[
                "fill-none",
                c.monton.dudoso ? "stroke-destructive" : "stroke-border",
              ]}
            />
            <text
              x={c.x + MARGEN}
              y={c.y + 15}
              class="fill-muted-foreground text-[12px]"
            >
              {c.rotulo}
            </text>
          </g>
        )}
      </For>
      <For each={ids()}>
        {(o) => (
          <Vuelo
            x={() => plano().sitios.get(o)?.x ?? 0}
            y={() => plano().sitios.get(o)?.y ?? 0}
          >
            <g class={apagada(o) ? "opacity-40" : undefined}>
              <rect
                width={ficha()}
                height={FICHA_ALTO}
                rx="7"
                stroke-width="1.5"
                data-foco={ganadora() && !apagada(o) ? "" : undefined}
                data-elegible={dudosa(o) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={ficha() / 2}
                y={FICHA_ALTO / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[13px]"
              >
                {nombreOrden(props.arbol().ordenes[o] ?? [])}
              </text>
            </g>
          </Vuelo>
        )}
      </For>
    </svg>
  );
}

const CAJA_ALTO = 28;
const CAJA_ANCHO = 44;
const SEP_NIVEL = 62;
const SEP_FILA = 22;
const COLA = 60;

function Arbol(props: {
  arbol: () => ArbolDecision;
  paso: () => PasoDecision;
  ancho: () => number;
}) {
  const a = props.arbol;
  const lienzo = () => props.ancho() - 40;
  const tumbado = () => a().n > 3;
  const hojas = () => a().ordenes.length;
  const px = (x: NodoDecision) => {
    if (tumbado()) return 6 + (x.prof * (lienzo() - COLA - 12)) / a().altura;
    return ((x.lugar + 0.5) * lienzo()) / hojas();
  };
  const py = (x: NodoDecision) =>
    tumbado()
      ? (x.lugar + 0.5) * SEP_FILA
      : CAJA_ALTO / 2 + 1 + x.prof * SEP_NIVEL;
  const alto = () =>
    tumbado() ? hojas() * SEP_FILA : a().altura * SEP_NIVEL + CAJA_ALTO + 2;
  const aristas = createMemo(() =>
    a().nodos.flatMap((x) =>
      x.orden
        ? []
        : [
            { de: x, a: a().nodos[x.si!]!, rama: "sí" },
            { de: x, a: a().nodos[x.no!]!, rama: "no" },
          ],
    ),
  );
  const enCamino = (id: number) => props.paso().camino.includes(id);
  const pisada = (de: NodoDecision, hasta: NodoDecision) =>
    enCamino(de.id) && enCamino(hasta.id);
  const enFoco = (x: NodoDecision) => {
    const p = props.paso();
    return p.foco === x.id || (p.fase === "hojas" && Boolean(x.orden));
  };
  const texto = (x: NodoDecision) =>
    x.orden ? nombreOrden(x.orden) : `${LETRAS[x.x!]}≤${LETRAS[x.y!]}?`;

  return (
    <svg
      role="img"
      aria-label={`Árbol de decisión con ${hojas()} hojas y altura ${a().altura}. ${
        props.paso().camino.length > 0
          ? `Camino marcado de ${props.paso().camino.length - 1} comparaciones.`
          : ""
      }`}
      viewBox={`0 0 ${lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={aristas()}>
        {(e) => (
          <g>
            <line
              x1={px(e.de)}
              y1={py(e.de)}
              x2={px(e.a)}
              y2={py(e.a)}
              stroke-width={pisada(e.de, e.a) ? 3 : 1.25}
              class={[
                "transition-colors duration-200",
                pisada(e.de, e.a) ? "stroke-gold" : "stroke-border",
              ]}
            />
            <Show when={!tumbado()}>
              <text
                x={(px(e.de) + px(e.a)) / 2 + (e.rama === "sí" ? -11 : 11)}
                y={(py(e.de) + py(e.a)) / 2 + 4}
                text-anchor="middle"
                class="fill-muted-foreground text-[12px]"
              >
                {e.rama}
              </text>
            </Show>
          </g>
        )}
      </For>
      <For each={a().nodos}>
        {(x) => (
          <Show
            when={!tumbado()}
            fallback={
              <g>
                <circle
                  cx={px(x)}
                  cy={py(x)}
                  r={enFoco(x) ? 7 : x.orden ? 3.5 : 5}
                  stroke-width="1.5"
                  data-foco={enFoco(x) ? "" : undefined}
                  data-elegible={enCamino(x.id) ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show when={x.orden}>
                  <text
                    x={px(x) + 10}
                    y={py(x)}
                    dominant-baseline="central"
                    class={[
                      "font-mono text-[12px]",
                      enCamino(x.id)
                        ? "fill-current font-semibold"
                        : "fill-muted-foreground",
                    ]}
                  >
                    {texto(x)}
                  </text>
                </Show>
              </g>
            }
          >
            <g>
              <rect
                x={px(x) - CAJA_ANCHO / 2}
                y={py(x) - CAJA_ALTO / 2}
                width={CAJA_ANCHO}
                height={CAJA_ALTO}
                rx={x.orden ? 4 : 14}
                stroke-width="1.5"
                data-foco={enFoco(x) ? "" : undefined}
                data-elegible={enCamino(x.id) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={px(x)}
                y={py(x)}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[12px]"
              >
                {texto(x)}
              </text>
            </g>
          </Show>
        )}
      </For>
    </svg>
  );
}
