/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, onSettled } from "solid-js";
import { gsap } from "gsap";
import {
  LECCION,
  aTexto,
  crearEntrada,
  leerMochila,
  trazarFila,
  trazarLlenar,
  trazarPrueba,
  trazarRegla,
  trazarSombra,
  trazarVuelta,
  nombreSeleccion,
  pesoDe,
  resolver,
  valorDe,
  type Comparacion,
  type Direccion,
  type Entrada,
  type PasoFila,
  type PasoPerfil,
} from "@lib/study/escenas/mochila";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import {
  CLASE_RAIZ,
  Empaque,
  NOTA,
  colocarEstante,
  kilosDe,
} from "./mochila-partes";
import { Selector } from "./rec-partes";

export type Capitulo =
  "regla" | "llenar" | "sombra" | "vuelta" | "prueba" | "fila";

type Linea = { texto: string; claves?: readonly string[] };

const CODIGO_REGLA: Linea[] = [
  { texto: "si p > c:", claves: ["no-cabe"] },
  { texto: "    v[i][c] ← v[i − 1][c]", claves: ["no-cabe"] },
  { texto: "si no:", claves: ["lee"] },
  {
    texto: "    v[i][c] ← mayor(v[i − 1][c], w + v[i − 1][c − p])",
    claves: ["lee", "sin", "con"],
  },
];

const CODIGO_LLENAR: Linea[] = [
  { texto: "función mochila(pesos, valores, W):" },
  { texto: "    n ← longitud(pesos)" },
  {
    texto: "    v ← matriz de n + 1 filas y W + 1 columnas, con ceros",
    claves: ["base"],
  },
  { texto: "    para i desde 1 hasta n:" },
  { texto: "        p ← pesos[i − 1]" },
  { texto: "        w ← valores[i − 1]" },
  { texto: "        para c desde 0 hasta W:" },
  { texto: "            v[i][c] ← v[i − 1][c]", claves: ["no-cabe", "sin"] },
  {
    texto: "            si p ≤ c y w + v[i − 1][c − p] > v[i][c]:",
    claves: ["lee"],
  },
  { texto: "                v[i][c] ← w + v[i − 1][c − p]", claves: ["con"] },
  { texto: "    devolver v[n][W]", claves: ["fin"] },
];

const CODIGO_SOMBRA: Linea[] = [
  { texto: "para i desde 1 hasta n:" },
  { texto: "    copia ← fila i − 1", claves: ["copia"] },
  { texto: "    mover copia p a la derecha", claves: ["mueve"] },
  { texto: "    subir copia w", claves: ["mueve"] },
  { texto: "    fila i ← lo más alto de las dos, en cada c", claves: ["fila"] },
  { texto: "devolver v[n][W]", claves: ["fin"] },
];

const CODIGO_VUELTA: Linea[] = [
  { texto: "función objetos_elegidos(v, pesos, W):" },
  { texto: "    c ← W", claves: ["inicio"] },
  { texto: "    para i desde n hasta 1, bajando:" },
  { texto: "        si v[i][c] ≠ v[i − 1][c]:", claves: ["compara", "salta"] },
  { texto: "            anotar el objeto i", claves: ["entra"] },
  { texto: "            c ← c − pesos[i − 1]", claves: ["entra"] },
  { texto: "    devolver lo anotado", claves: ["fin"] },
];

const CODIGO_PRUEBA: Linea[] = [
  { texto: "v[0][c] ← 0", claves: ["base"] },
  { texto: "# supón correcta la fila i − 1", claves: ["supone"] },
  { texto: "sin ← v[i − 1][c]", claves: ["sin"] },
  { texto: "con ← w + v[i − 1][c − p]", claves: ["lleva", "resto"] },
  { texto: "v[i][c] ← mayor(sin, con)", claves: ["fin"] },
];

const codigoFila = (d: Direccion): Linea[] => [
  { texto: "función mochila(pesos, valores, W):" },
  { texto: "    v ← array de W + 1 ceros", claves: ["inicio"] },
  { texto: "    para i desde 0 hasta longitud(pesos) − 1:" },
  {
    texto:
      d === "baja"
        ? "        para c desde W hasta pesos[i], bajando:"
        : "        para c desde pesos[i] hasta W, subiendo:",
    claves: ["lee"],
  },
  {
    texto: "            v[c] ← mayor(v[c], valores[i] + v[c − pesos[i]])",
    claves: ["escribe"],
  },
  { texto: "    devolver v[W]", claves: ["fin"] },
];

const CODIGOS: Record<Exclude<Capitulo, "fila">, Linea[]> = {
  regla: CODIGO_REGLA,
  llenar: CODIGO_LLENAR,
  sombra: CODIGO_SOMBRA,
  vuelta: CODIGO_VUELTA,
  prueba: CODIGO_PRUEBA,
};

const TRAZAS: Record<
  Exclude<Capitulo, "fila">,
  (e: Entrada) => PasoPerfil[]
> = {
  regla: trazarRegla,
  llenar: trazarLlenar,
  sombra: trazarSombra,
  vuelta: trazarVuelta,
  prueba: trazarPrueba,
};

const EJEMPLOS = [
  { nombre: "Otros objetos", texto: "5: 2 3, 3 4, 4 5" },
  { nombre: "Cuatro objetos", texto: "8: 2 3, 3 4, 4 5, 5 8" },
];

const ETIQUETA = "Capacidad, dos puntos, y peso y valor de cada objeto";

const IZQUIERDA = 24;
const DERECHA = 6;
const ARRIBA = 38;
const ALTO_BARRAS = 140;
const FILA = 24;

const usarColumnas = (lienzo: () => number, W: () => number) => {
  const util = () => lienzo() - IZQUIERDA - DERECHA;
  const col = () => Math.min(54, util() / (W() + 1));
  const x0 = () => IZQUIERDA + (util() - col() * (W() + 1)) / 2;
  return {
    col,
    x0,
    cx: (c: number) => x0() + (c + 0.5) * col(),
    dentro: (x: number, mitad: number) =>
      Math.min(lienzo() - mitad - 2, Math.max(mitad + 2, x)),
  };
};

type Columnas = ReturnType<typeof usarColumnas>;

const BASE = ARRIBA + ALTO_BARRAS;

function Tramo(props: {
  g: Columnas;
  de: number;
  hasta: number;
  rotulo: string;
}) {
  const izq = () => Math.min(props.g.cx(props.de), props.g.cx(props.hasta));
  const der = () => Math.max(props.g.cx(props.de), props.g.cx(props.hasta));
  return (
    <g>
      <path
        d={`M ${izq()} 18 V 12 H ${der()} V 18`}
        fill="none"
        stroke-width="1.5"
        class="stroke-gold"
      />
      <text
        x={props.g.dentro((izq() + der()) / 2, 28)}
        y={10}
        text-anchor="middle"
        class="fill-foreground text-[11px]"
      >
        {props.rotulo}
      </text>
    </g>
  );
}

function Torre(props: {
  g: Columnas;
  cmp: Comparacion;
  c: number;
  unidad: number;
  valor: number;
}) {
  let el: SVGGElement | undefined;
  const ancho = () => (props.g.col() - 6) / 2;
  const salto = () => (props.cmp.desde - props.c) * props.g.col();
  onSettled(() => {
    if (el && !reducido())
      gsap.from(el, { x: salto(), duration: 0.55, ease: "power2.inOut" });
  });
  const altoBase = () => props.cmp.base * props.unidad;
  const altoBloque = () => props.valor * props.unidad;
  const x = () => props.g.cx(props.c) + 0.5;
  return (
    <g ref={el}>
      <rect
        x={x()}
        y={BASE - altoBase()}
        width={ancho()}
        height={altoBase()}
        class="fill-muted-foreground/50"
      />
      <rect
        x={x()}
        y={BASE - altoBase() - altoBloque()}
        width={ancho()}
        height={altoBloque()}
        class="fill-gold"
      />
    </g>
  );
}

function Barras(props: {
  e: () => Entrada;
  paso: () => PasoPerfil;
  oculto: () => boolean;
  lienzo: () => number;
  g: Columnas;
}) {
  const g = props.g;
  const e = props.e;
  const n = () => e().objetos.length;
  const columnas = createMemo(() =>
    Array.from({ length: e().W + 1 }, (_, k) => k),
  );
  const filas = createMemo(() => Array.from({ length: n() + 1 }, (_, k) => k));
  const paso = props.paso;
  const tope = createMemo(() => Math.max(1, ...resolver(e()).flat()));
  const unidad = () => ALTO_BARRAS / tope();
  const arriba = (c: number) =>
    paso().i > 0 ? paso().tabla[paso().i - 1]![c] : undefined;
  const actual = (c: number) => paso().tabla[paso().i]![c];
  const yFila = (i: number) => BASE + 28 + i * FILA;
  const alto = () => yFila(n() + 1) + 4;
  const leida = (i: number, c: number) =>
    paso().leidas.some((l) => l[0] === i && l[1] === c);
  const cmp = () => paso().comparar;
  const objeto = () => e().objetos[paso().i - 1];
  const dudando = (c: number) =>
    cmp() !== undefined && !cmp()!.gana && paso().c === c && !props.oculto();
  const ganaCon = (c: number) => paso().c === c && cmp()?.gana === "con";
  const fuente = () => (g.col() >= 30 ? "text-[13px]" : "text-[12px]");
  const movida = () => paso().copia === "movida";
  const torre = createMemo(() => {
    const m = cmp();
    const c = paso().c;
    if (!m || m.gana || c === undefined || props.oculto()) return undefined;
    return { cmp: m, c, valor: objeto()?.valor ?? 0 };
  });
  const copia = () => {
    const o = objeto();
    if (!paso().copia || !o || o.peso > e().W) return [];
    return columnas().filter((c) => c <= e().W - o.peso);
  };
  return (
    <svg
      role="img"
      aria-label={`Fila ${paso().i} de la tabla: ${paso()
        .tabla[paso().i]!.map((v, c) => `capacidad ${c}, ${v ?? "vacía"}`)
        .join("; ")}.`}
      viewBox={`0 0 ${props.lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <Show when={cmp()}>
        {(m) => (
          <Tramo
            g={g}
            de={m().desde}
            hasta={paso().c ?? 0}
            rotulo={`${objeto()?.peso ?? 0} kg menos`}
          />
        )}
      </Show>
      <For each={columnas()}>
        {(c) => {
          const altura = (v: number | undefined) =>
            Math.max(2, (v ?? 0) * unidad());
          const w = () => g.col() - 6;
          const x = () => g.cx(c) - w() / 2;
          const valor = () => actual(c);
          return (
            <g>
              <Show when={arriba(c) !== undefined && !dudando(c)}>
                <rect
                  x={x()}
                  y={BASE - altura(arriba(c))}
                  width={w()}
                  height={altura(arriba(c))}
                  rx="3"
                  stroke-dasharray="3 3"
                  class="fill-none stroke-muted-foreground"
                />
              </Show>
              <Show when={valor() !== undefined}>
                <rect
                  x={x()}
                  y={BASE - altura(valor())}
                  width={w()}
                  height={altura(valor())}
                  rx="3"
                  stroke-width="1.5"
                  data-foco={paso().c === c ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
              </Show>
              <Show when={ganaCon(c) && objeto()}>
                <rect
                  x={x()}
                  y={BASE - altura(valor())}
                  width={w()}
                  height={(objeto()?.valor ?? 0) * unidad()}
                  rx="3"
                  class="fill-gold"
                />
              </Show>
              <Show when={dudando(c)}>
                <rect
                  x={g.cx(c) - w() / 2}
                  y={BASE - altura(cmp()?.sin)}
                  width={w() / 2 - 1}
                  height={altura(cmp()?.sin)}
                  rx="2"
                  class="fill-muted-foreground/50"
                />
              </Show>
              <text
                x={g.cx(c)}
                y={BASE - altura(valor() ?? arriba(c)) - 5}
                text-anchor="middle"
                class={[
                  "font-mono font-semibold",
                  fuente(),
                  valor() === undefined
                    ? "fill-muted-foreground"
                    : "fill-current",
                ]}
              >
                {dudando(c) ? "" : (valor() ?? arriba(c) ?? "")}
              </text>
              <text
                x={g.cx(c)}
                y={BASE + 16}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {c}
              </text>
            </g>
          );
        }}
      </For>
      <line
        x1={g.x0()}
        x2={g.x0() + g.col() * columnas().length}
        y1={BASE}
        y2={BASE}
        stroke-width="1.5"
        class="stroke-foreground"
      />
      <text
        x={4}
        y={BASE + 16}
        class="fill-muted-foreground font-mono text-[12px]"
      >
        c
      </text>
      <Show when={torre()} keyed>
        {(t) => (
          <Torre g={g} cmp={t.cmp} c={t.c} unidad={unidad()} valor={t.valor} />
        )}
      </Show>
      <Show when={copia().length > 0 ? paso().i : undefined} keyed>
        {(i) => (
          <Vuelo
            x={() => (movida() ? (objeto()?.peso ?? 0) * g.col() : 0)}
            y={() => (movida() ? -(objeto()?.valor ?? 0) * unidad() : 0)}
          >
            <For each={copia()}>
              {(c) => {
                const v = () => paso().tabla[i - 1]?.[c] ?? 0;
                return (
                  <rect
                    x={g.cx(c) - (g.col() - 6) / 2}
                    y={BASE - v() * unidad()}
                    width={g.col() - 6}
                    height={Math.max(2, v() * unidad())}
                    rx="3"
                    stroke-width="2"
                    class="fill-gold/25 stroke-gold"
                  />
                );
              }}
            </For>
          </Vuelo>
        )}
      </Show>
      <For each={filas()}>
        {(i) => (
          <g>
            <text
              x={g.x0() - 6}
              y={yFila(i) + FILA / 2}
              text-anchor="end"
              dominant-baseline="central"
              class={[
                "font-mono text-[12px]",
                paso().i === i
                  ? "fill-foreground font-semibold"
                  : "fill-muted-foreground",
              ]}
            >
              {(paso().ciertas ?? -1) >= i ? `${i}✓` : i}
            </text>
            <For each={columnas()}>
              {(c) => (
                <g>
                  <rect
                    x={g.cx(c) - g.col() / 2 + 1}
                    y={yFila(i) + 1}
                    width={g.col() - 2}
                    height={FILA - 2}
                    rx="4"
                    stroke-width="1.5"
                    data-foco={
                      paso().i === i && paso().c === c ? "" : undefined
                    }
                    data-elegible={leida(i, c) ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={g.cx(c)}
                    y={yFila(i) + FILA / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[12px]"
                  >
                    {paso().tabla[i]![c] ?? ""}
                  </text>
                </g>
              )}
            </For>
          </g>
        )}
      </For>
    </svg>
  );
}

function Tabla(props: { capitulo: Exclude<Capitulo, "fila"> }) {
  let raiz: HTMLDivElement | undefined;
  const traza = TRAZAS[props.capitulo];
  const [entrada, setEntrada] = createSignal(LECCION);
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoPerfil>(
    () => raiz,
    () => traza(entrada()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const lienzo = () => ancho() - 40;
  const g = usarColumnas(lienzo, () => entrada().W);
  const conMochila = props.capitulo === "vuelta" || props.capitulo === "prueba";
  const orden = createMemo(() => entrada().objetos.map((_, k) => k));
  const filas = createMemo(() => {
    const kilos = kilosDe(entrada());
    const kilo = Math.min(56, (lienzo() - 24) / kilos);
    return colocarEstante(entrada(), orden(), kilo, kilos * kilo).filas;
  });
  const objeto = () => entrada().objetos[paso().i - 1];
  const enviar = (texto: string) => {
    const l = leerMochila(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setEntrada(l.entrada);
    r.cargar(traza(l.entrada));
  };
  const lineas = () =>
    CODIGOS[props.capitulo].map((l) => ({
      texto: l.texto,
      activa: !oculto() && (l.claves?.includes(paso().linea) ?? false),
    }));
  const dentro = () => paso().dentro ?? [];
  const cmp = () => paso().comparar;

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre={paso().i > 0 ? `Objeto ${paso().i}` : "Objeto"}
          valor={
            objeto() ? `${objeto()!.peso} kg, ${objeto()!.valor}` : "ninguno"
          }
        />
        <Dato
          nombre="Capacidad c"
          valor={paso().c === undefined ? "·" : String(paso().c)}
        />
        <Show
          when={!conMochila}
          fallback={
            <Dato
              nombre="En la mochila"
              valor={`${pesoDe(entrada(), dentro())} kg, ${valorDe(entrada(), dentro())}`}
              activa={dentro().length > 0}
            />
          }
        >
          <Dato
            nombre="No llevarlo"
            valor={cmp() && !oculto() ? String(cmp()!.sin) : "·"}
            activa={cmp()?.gana === "sin"}
          />
          <Dato
            nombre="Llevarlo"
            valor={
              cmp() && !oculto()
                ? `${objeto()?.valor} + ${cmp()!.base} = ${cmp()!.con}`
                : "·"
            }
            activa={cmp()?.gana === "con"}
          />
        </Show>
      </div>

      <Show when={conMochila}>
        <Empaque
          e={entrada}
          orden={orden}
          dentro={dentro}
          lienzo={lienzo}
          escala={() => kilosDe(entrada())}
          filas={filas}
          focos={() => paso().resaltar ?? []}
          etiqueta={() =>
            `Mochila de ${entrada().W} kilos con ${nombreSeleccion(dentro()).toLowerCase()}.`
          }
        />
      </Show>

      <Barras e={entrada} paso={paso} oculto={oculto} lienzo={lienzo} g={g} />

      <p class={NOTA}>
        Cada barra es lo mejor con esa capacidad, y debajo está la misma cifra
        en la tabla v[i][c]. La línea de puntos es la fila de arriba. A la
        izquierda va i.
      </p>

      <CampoDatos
        etiqueta={ETIQUETA}
        inicial={aTexto(LECCION)}
        accion="Ejecutar"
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
      </Lateral>
    </div>
  );
}

const ALTO_FILA = 190;

function Fila() {
  let raiz: HTMLDivElement | undefined;
  const [entrada, setEntrada] = createSignal(crearEntrada(6, [[2, 5]]));
  const [direccion, setDireccion] = createSignal<Direccion>("sube");
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoFila>(
    () => raiz,
    () => trazarFila(entrada(), direccion()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const lienzo = () => ancho() - 40;
  const g = usarColumnas(lienzo, () => entrada().W);
  const columnas = createMemo(() =>
    Array.from({ length: entrada().W + 1 }, (_, k) => k),
  );
  const tope = createMemo(() =>
    Math.max(1, ...r.pasos().flatMap((p) => [...p.v])),
  );
  const unidad = () => ALTO_FILA / tope();
  const base = () => ARRIBA + ALTO_FILA;
  const alto = () => base() + 24;
  const enviar = (texto: string) => {
    const l = leerMochila(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setEntrada(l.entrada);
    r.cargar(trazarFila(l.entrada, direccion()));
  };
  const lineas = () =>
    codigoFila(direccion()).map((l) => ({
      texto: l.texto,
      activa: !oculto() && (l.claves?.includes(paso().linea) ?? false),
    }));
  const fuente = () => (g.col() >= 30 ? "text-[14px]" : "text-[12px]");
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Objeto"
          valor={`${paso().objeto + 1}: ${entrada().objetos[paso().objeto]!.peso} kg, ${entrada().objetos[paso().objeto]!.valor}`}
        />
        <Dato
          nombre="c"
          valor={paso().c === undefined ? "·" : String(paso().c)}
        />
        <Dato
          nombre="¿Un objeto dos veces?"
          valor={paso().repetida ? "Sí" : "No"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Una sola fila: ${paso()
          .v.map((v, c) => `v[${c}] = ${v}`)
          .join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={paso().desde !== undefined}>
          <Tramo
            g={g}
            de={paso().desde ?? 0}
            hasta={paso().c ?? 0}
            rotulo={`lee v[${paso().desde}]`}
          />
        </Show>
        <For each={columnas()}>
          {(c) => {
            const w = () => g.col() - 6;
            const pila = () => paso().pila[c] ?? [];
            const hasta = (k: number) =>
              pila()
                .slice(0, k)
                .reduce((s, o) => s + entrada().objetos[o]!.valor, 0);
            return (
              <g>
                <For each={pila().map((o, k) => [o, k] as const)}>
                  {([o, k]) => {
                    const valor = () => entrada().objetos[o]!.valor;
                    const y = () => base() - (hasta(k) + valor()) * unidad();
                    const repite = () => pila().indexOf(o) < k;
                    return (
                      <g>
                        <rect
                          x={g.cx(c) - w() / 2}
                          y={y()}
                          width={w()}
                          height={valor() * unidad() - 2}
                          rx="3"
                          stroke-width="1.5"
                          stroke-dasharray={repite() ? "4 3" : undefined}
                          data-foco={
                            paso().c === c && !repite() ? "" : undefined
                          }
                          class={
                            repite()
                              ? "fill-destructive/15 stroke-destructive"
                              : "escena-cubeta transition-colors duration-200"
                          }
                        />
                        <Show when={valor() * unidad() >= 18 && g.col() >= 18}>
                          <text
                            x={g.cx(c)}
                            y={y() + (valor() * unidad()) / 2 - 1}
                            text-anchor="middle"
                            dominant-baseline="central"
                            class="fill-muted-foreground text-[11px]"
                          >
                            {o + 1}
                          </text>
                        </Show>
                      </g>
                    );
                  }}
                </For>
                <text
                  x={g.cx(c)}
                  y={base() - paso().v[c]! * unidad() - 6}
                  text-anchor="middle"
                  class={["fill-current font-mono font-semibold", fuente()]}
                >
                  {paso().v[c]}
                </text>
                <text
                  x={g.cx(c)}
                  y={base() + 17}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {c}
                </text>
              </g>
            );
          }}
        </For>
        <line
          x1={g.x0()}
          x2={g.x0() + g.col() * columnas().length}
          y1={base()}
          y2={base()}
          stroke-width="1.5"
          class="stroke-foreground"
        />
        <text
          x={4}
          y={base() + 17}
          class="fill-muted-foreground font-mono text-[12px]"
        >
          c
        </text>
      </svg>

      <p class={NOTA}>
        Cada bloque es un objeto dentro de ese valor, con su número. Un bloque
        rojo a rayas es un objeto contado por segunda vez.
      </p>

      <Selector
        etiqueta="Hacia dónde va c"
        opciones={[
          { id: "sube", nombre: "c subiendo" },
          { id: "baja", nombre: "c bajando" },
        ]}
        valor={direccion}
        alElegir={(d) => {
          setDireccion(d);
          r.cargar(trazarFila(entrada(), d));
        }}
      />

      <CampoDatos
        etiqueta={ETIQUETA}
        inicial="6: 2 5"
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "La mochila de 7", texto: aTexto(LECCION) },
          { nombre: "Dos ligeros", texto: "7: 2 3, 3 5" },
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

export default function EscenaPerfil(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Show when={c === "fila" ? undefined : c} keyed fallback={<Fila />}>
      {(capitulo) => <Tabla capitulo={capitulo} />}
    </Show>
  );
}
