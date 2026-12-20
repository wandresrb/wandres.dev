/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  contarEscalera,
  fotoMapa,
  leerMonedas,
  leerPalabras,
  mapaArbol,
  mapaEscalera,
  mapaMerge,
  mapaMonedas,
  mapaSubsecuencia,
  trazarCrece,
  trazarMapa,
  type CapituloCrece,
  type Mapa,
} from "@lib/study/escenas/programacion-dinamica";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import type { crearGraficaMedida, Medida } from "./alg-grafica";
import { Selector } from "./rec-partes";

export type Capitulo = CapituloCrece | "nada" | "monedas" | "clave";

const CODIGO_ESCALERA = [
  "función escalera(n):",
  "    si n ≤ 1:",
  "        devolver 1",
  "    devolver escalera(n − 1) + escalera(n − 2)",
];

function Crece(props: { capitulo: CapituloCrece }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const [error, setError] = createSignal("");
  const [n, setN] = createSignal(12);
  const r = usarPasos(
    () => raiz,
    () => trazarCrece(props.capitulo),
  );
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const medida = createMemo(() => ({
    sin: contarEscalera(n(), false).llamadas,
    con: contarEscalera(n(), true).llamadas,
  }));

  const vista = (): Medida => ({
    forma: "linea",
    marcas: paso().marcas,
    ejeX: "n, peldaños",
    ejeY: "cantidad",
    log: true,
    compacto: true,
    hasta: paso().hasta,
    series: paso().conGuardar
      ? [
          { nombre: "Sin guardar", valores: paso().sin, tono: "base" },
          { nombre: "Guardando", valores: paso().con, tono: "heroe" },
        ]
      : [
          { nombre: "Llamadas", valores: paso().sin, tono: "heroe" },
          { nombre: "Peldaños", valores: paso().distintos, tono: "referencia" },
        ],
  });

  createEffect(
    () => [grafica(), paso().hasta, paso().conGuardar, vista()] as const,
    ([g, , , view]) => {
      g?.pintar(view, true, !reducido());
    },
  );

  onSettled(() => {
    if (!raiz || !lienzo) return;
    let vivo = true;
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    const tamano = new ResizeObserver(() => grafica()?.medir());
    tamano.observe(lienzo);
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(lienzo!));
    });
    return () => {
      vivo = false;
      tema.disconnect();
      tamano.disconnect();
      grafica()?.cerrar();
    };
  });

  const enviar = (t: string) => {
    const l = leerNumeros(t, { min: 1, max: 30, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
  };
  const lineas = () =>
    (paso().conGuardar
      ? [
          "función escalera(n, memo):",
          "    si n ≤ 1:",
          "        devolver 1",
          "    si memo contiene n:",
          "        devolver memo[n]",
          "    r ← escalera(n − 1, memo) + escalera(n − 2, memo)",
          "    memo[n] ← r",
          "    devolver r",
        ]
      : CODIGO_ESCALERA
    ).map((texto, k) => ({ texto, activa: !oculto() && k === 3 }));
  const ultimaMarca = () => paso().marcas[paso().hasta - 1];

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre={`Sin guardar, n = ${n()}`}
          valor={medida().sin.toLocaleString("es")}
        />
        <Show when={props.capitulo === "guardado"}>
          <Dato
            nombre={`Guardando, n = ${n()}`}
            valor={oculto() ? "?" : String(medida().con)}
          />
        </Show>
        <Dato nombre={`Peldaños, n = ${n()}`} valor={String(n() + 1)} />
      </div>

      <div
        ref={lienzo}
        role="img"
        aria-label={`Llamadas de escalera(n), medidas con un contador. Con n = ${ultimaMarca()}: ${paso().sin[paso().hasta - 1]?.toLocaleString("es")} llamadas sin guardar.`}
        class="h-72 w-full sm:h-80"
      />

      <CampoDatos
        etiqueta="Tu n, hasta 30"
        inicial={String(n())}
        accion="Medir"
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

const CODIGOS = {
  arbol: [
    "función suma(nodo):",
    "    si nodo es nada:",
    "        devolver 0",
    "    devolver nodo.valor + suma(nodo.izquierdo) + suma(nodo.derecho)",
  ],
  merge: [
    "función ordenar(lo, hi):",
    "    si lo = hi:",
    "        devolver",
    "    mid ← ⌊(lo + hi) / 2⌋",
    "    ordenar(lo, mid)",
    "    ordenar(mid + 1, hi)",
    "    mezclar las dos mitades",
  ],
  escalera: CODIGO_ESCALERA,
  monedas: [
    "función maneras(k, m):",
    "    si k = 0:",
    "        devolver 1",
    "    si k < 0 o m = 0:",
    "        devolver 0",
    "    devolver maneras(k − moneda[m − 1], m) + maneras(k, m − 1)",
  ],
  clave: [
    "función f(i, j):",
    "    si i = longitud(a) o j = longitud(b):",
    "        devolver 0",
    "    si memo contiene clave:",
    "        devolver memo[clave]",
    "    si a[i] = b[j]:",
    "        r ← 1 + f(i + 1, j + 1)",
    "    si no:",
    "        r ← mayor(f(i + 1, j), f(i, j + 1))",
    "    memo[clave] ← r",
    "    devolver r",
  ],
};

const RECURSIVAS: Record<keyof typeof CODIGOS, readonly number[]> = {
  arbol: [3],
  merge: [4, 5],
  escalera: [3],
  monedas: [5],
  clave: [6, 8],
};

type Problema = "arbol" | "merge" | "escalera";

const TAMANO: Record<
  Problema,
  { etiqueta: string; min: number; max: number; inicial: number }
> = {
  arbol: {
    etiqueta: "Niveles del árbol, de 2 a 4",
    min: 2,
    max: 4,
    inicial: 4,
  },
  merge: {
    etiqueta: "Valores por ordenar, de 2 a 8",
    min: 2,
    max: 8,
    inicial: 8,
  },
  escalera: { etiqueta: "Peldaños, de 2 a 7", min: 2, max: 7, inicial: 5 },
};

const mapaDe = (p: Problema, n: number) =>
  p === "arbol" ? mapaArbol(n) : p === "merge" ? mapaMerge(n) : mapaEscalera(n);

const FILA_ARBOL = 50;
const HOJA = 1.8;
const LADO = 38;
const MARGEN_FILA = 34;
const MARGEN_NOTA = 42;

function Tablero(props: { capitulo: "nada" | "monedas" | "clave" }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): Mapa =>
    props.capitulo === "nada"
      ? mapaArbol(4)
      : props.capitulo === "monedas"
        ? mapaMonedas(10, [1, 3, 4], false)
        : mapaSubsecuencia("abcb", "bdcab", "i");
  const [mapa, setMapa] = createSignal<Mapa>(inicial());
  const [problema, setProblema] = createSignal<Problema>("arbol");
  const [guardar, setGuardar] = createSignal(false);
  const [clave, setClave] = createSignal<"i" | "ij">("i");
  const [palabras, setPalabras] = createSignal<readonly string[]>([
    "abcb",
    "bdcab",
  ]);
  const [pago, setPago] = createSignal({
    k: 10,
    monedas: [1, 3, 4] as readonly number[],
  });
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarMapa(inicial()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const foto = createMemo(() => fotoMapa(mapa(), paso().hechos));

  const correr = (m: Mapa) => {
    setMapa(m);
    r.cargar(trazarMapa(m));
  };
  const rejilla = () => props.capitulo !== "nada" && mapa().filas > 1;
  const arbol = () => Boolean(mapa().aristas);
  const lienzo = () => ancho() - 40;
  const izquierda = () => (rejilla() ? MARGEN_FILA : 0);
  const derecha = () => (mapa().notaPorFila ? MARGEN_NOTA : 0);
  const util = () => lienzo() - izquierda() - derecha();
  const unidad = () =>
    arbol()
      ? Math.min(40, util() / (mapa().columnas + HOJA - 1))
      : Math.min(58, util() / mapa().columnas);
  const anchoCelda = () =>
    Math.min(arbol() ? HOJA * unidad() : unidad() - 2, 54);
  const altoCelda = () =>
    arbol() ? 34 : rejilla() ? Math.min(LADO, Math.max(30, unidad())) : 54;
  const paso_y = () => (arbol() ? FILA_ARBOL : altoCelda() + 3);
  const encabezado = () => (arbol() ? 2 : 22);
  const x0 = () => izquierda() + (util() - unidad() * mapa().columnas) / 2;
  const cx = (x: number) => x0() + (x + 0.5) * unidad();
  const cy = (y: number) => encabezado() + y * paso_y() + altoCelda() / 2;
  const alto = () => cy(mapa().filas - 1) + altoCelda() / 2 + 4;
  const lugar = createMemo(
    () => new Map(mapa().celdas.map((c) => [c.id, c] as const)),
  );
  const columnas = createMemo(() =>
    Array.from({ length: mapa().columnas }, (_, k) => k),
  );
  const filas = createMemo(() =>
    Array.from({ length: mapa().filas }, (_, k) => k),
  );
  const tamanoLetra = () => (anchoCelda() < 20 ? "text-[11px]" : "text-[14px]");
  const conRotulo = (x: number) => unidad() >= 20 || x % 2 === 0;

  const enviar = (t: string) => {
    if (props.capitulo === "nada") {
      const lim = TAMANO[problema()];
      const l = leerNumeros(t, {
        min: lim.min,
        max: lim.max,
        largoMin: 1,
        largoMax: 1,
      });
      if (!l.ok) return setError(l.error);
      setError("");
      return correr(mapaDe(problema(), l.valores[0]!));
    }
    if (props.capitulo === "monedas") {
      const l = leerMonedas(t, 12, 5);
      if (!l.ok) return setError(l.error);
      setError("");
      setPago({ k: l.cantidad, monedas: l.monedas });
      return correr(mapaMonedas(l.cantidad, l.monedas, guardar()));
    }
    const l = leerPalabras(t, 2);
    if (!l.ok) return setError(l.error);
    setError("");
    setPalabras(l.palabras);
    correr(mapaSubsecuencia(l.palabras[0]!, l.palabras[1]!, clave()));
  };

  const lineas = () => {
    const c = props.capitulo === "nada" ? problema() : props.capitulo;
    const lista = CODIGOS[c];
    const fin = paso().hechos >= mapa().golpes.length;
    return lista.map((texto, k) => ({
      texto,
      activa:
        !oculto() && (fin ? k === lista.length - 1 : RECURSIVAS[c].includes(k)),
    }));
  };
  const leyenda = () =>
    props.capitulo === "clave"
      ? mapa().notaPorFila
        ? "La memoria tiene una nota por fila, a la derecha. Una casilla con ! leyó un número que no es su respuesta."
        : "El número de una casilla es lo que guardó la memoria para esa pregunta."
      : "El número de una casilla dice cuántas llamadas cayeron en ella. Más de una, y brilla.";

  const contenido = (id: string) => {
    const c = foto().celdas.get(id);
    if (!c || c.veces === 0) return "";
    if (props.capitulo !== "clave") return c.veces > 99 ? "+" : String(c.veces);
    return c.mal ? "!" : (c.valor?.toString() ?? "·");
  };
  const nombreCelda = (id: string) =>
    props.capitulo === "clave" ? `f(${id.replace(",", ", ")})` : id;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Llamadas"
          valor={
            oculto() && paso().hechos === 0 ? "?" : String(foto().llamadas)
          }
        />
        <Dato
          nombre="Subproblemas distintos"
          valor={String(mapa().distintos)}
        />
        <Show when={props.capitulo === "clave"}>
          <Dato
            nombre="Devuelve"
            valor={
              paso().hechos >= mapa().golpes.length
                ? String(mapa().resultado)
                : "?"
            }
            activa={
              paso().hechos >= mapa().golpes.length &&
              mapa().resultado === mapa().correcto
            }
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`${mapa().nombre}: ${mapa().distintos} subproblemas y ${foto().llamadas} llamadas hasta ahora.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={mapa().aristas ?? []}>
          {([p, h]) => (
            <line
              x1={cx(lugar().get(p)?.x ?? 0)}
              y1={cy(lugar().get(p)?.y ?? 0)}
              x2={cx(lugar().get(h)?.x ?? 0)}
              y2={cy(lugar().get(h)?.y ?? 0)}
              stroke-width="1.5"
              class="stroke-border"
            />
          )}
        </For>
        <Show when={!arbol()}>
          <For each={columnas()}>
            {(x) => (
              <Show when={conRotulo(x)}>
                <text
                  x={cx(x)}
                  y={14}
                  text-anchor="middle"
                  class={[
                    "fill-muted-foreground font-mono",
                    unidad() < 20 ? "text-[10px]" : "text-[12px]",
                  ]}
                >
                  {mapa().rotuloCol(x)}
                </text>
              </Show>
            )}
          </For>
        </Show>
        <Show when={rejilla()}>
          <For each={filas()}>
            {(y) => (
              <text
                x={MARGEN_FILA - 8}
                y={cy(y)}
                text-anchor="end"
                dominant-baseline="central"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {mapa().rotuloFil(y)}
              </text>
            )}
          </For>
        </Show>
        <For each={mapa().celdas}>
          {(c) => {
            const estado = () => foto().celdas.get(c.id);
            const veces = () => estado()?.veces ?? 0;
            const repetida = () => props.capitulo !== "clave" && veces() > 1;
            const mal = () => Boolean(estado()?.mal);
            return (
              <g>
                <rect
                  x={cx(c.x) - anchoCelda() / 2}
                  y={cy(c.y) - altoCelda() / 2}
                  width={anchoCelda()}
                  height={altoCelda()}
                  rx="7"
                  stroke-width="1.5"
                  data-foco={foto().ultimo === c.id && !mal() ? "" : undefined}
                  data-elegible={repetida() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show when={repetida()}>
                  <rect
                    x={cx(c.x) - anchoCelda() / 2}
                    y={cy(c.y) - altoCelda() / 2}
                    width={anchoCelda()}
                    height={altoCelda()}
                    rx="7"
                    class="fill-gold/25 transition-colors duration-200"
                  />
                </Show>
                <Show when={mal()}>
                  <rect
                    x={cx(c.x) - anchoCelda() / 2}
                    y={cy(c.y) - altoCelda() / 2}
                    width={anchoCelda()}
                    height={altoCelda()}
                    rx="7"
                    stroke-width="2"
                    stroke-dasharray="4 3"
                    class="fill-destructive/15 stroke-destructive"
                  />
                </Show>
                <text
                  x={cx(c.x)}
                  y={cy(c.y)}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "fill-current font-mono font-semibold",
                    tamanoLetra(),
                  ]}
                >
                  {contenido(c.id)}
                </text>
                <title>{nombreCelda(c.id)}</title>
              </g>
            );
          }}
        </For>
        <Show when={mapa().notaPorFila}>
          <For each={filas()}>
            {(y) => {
              const nota = () => foto().notasFila.get(y);
              return (
                <Show when={nota() !== undefined}>
                  <rect
                    x={lienzo() - MARGEN_NOTA + 6}
                    y={cy(y) - altoCelda() / 2}
                    width={MARGEN_NOTA - 6}
                    height={altoCelda()}
                    rx="7"
                    stroke-width="1.5"
                    class="fill-gold/25 stroke-gold"
                  />
                  <text
                    x={lienzo() - (MARGEN_NOTA - 6) / 2}
                    y={cy(y)}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[15px] font-semibold"
                  >
                    {nota()}
                  </text>
                </Show>
              );
            }}
          </For>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">{leyenda()}</p>

      <Show when={props.capitulo === "nada"}>
        <Selector
          etiqueta="Recursión"
          opciones={[
            { id: "arbol", nombre: "Suma de un árbol" },
            { id: "merge", nombre: "Merge sort" },
            { id: "escalera", nombre: "Escalera" },
          ]}
          valor={problema}
          alElegir={(p) => {
            setProblema(p);
            setError("");
            correr(mapaDe(p, TAMANO[p].inicial));
          }}
        />
      </Show>
      <Show when={props.capitulo === "monedas"}>
        <Selector
          etiqueta="Respuestas ya calculadas"
          opciones={[
            { id: "olvidar", nombre: "Olvidarlas" },
            { id: "guardar", nombre: "Guardarlas" },
          ]}
          valor={() => (guardar() ? "guardar" : "olvidar")}
          alElegir={(v) => {
            const g = v === "guardar";
            setGuardar(g);
            correr(mapaMonedas(pago().k, pago().monedas, g));
          }}
        />
      </Show>
      <Show when={props.capitulo === "clave"}>
        <Selector
          etiqueta="Clave de la memoria"
          opciones={[
            { id: "i", nombre: "Solo i" },
            { id: "ij", nombre: "i y j" },
          ]}
          valor={clave}
          alElegir={(v) => {
            setClave(v);
            correr(mapaSubsecuencia(palabras()[0]!, palabras()[1]!, v));
          }}
        />
      </Show>

      <Show
        when={props.capitulo === "nada"}
        fallback={
          <CampoDatos
            etiqueta={
              props.capitulo === "monedas"
                ? "Cantidad hasta 12, y después monedas hasta 5"
                : "Dos palabras, hasta 6 letras"
            }
            inicial={
              props.capitulo === "monedas" ? "10, 1, 3, 4" : "abcb bdcab"
            }
            accion="Ejecutar"
            error={error}
            alEnviar={enviar}
            ejemplos={
              props.capitulo === "monedas"
                ? [{ nombre: "11 con 1, 2 y 5", texto: "11, 1, 2, 5" }]
                : [{ nombre: "gato, pato", texto: "gato pato" }]
            }
          />
        }
      >
        <Show when={problema()} keyed>
          {(p) => (
            <CampoDatos
              etiqueta={TAMANO[p].etiqueta}
              inicial={String(TAMANO[p].inicial)}
              accion="Ejecutar"
              error={error}
              alEnviar={enviar}
            />
          )}
        </Show>
      </Show>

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

export default function EscenaSubproblemas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Show
      when={c === "crece" || c === "guardado" ? c : undefined}
      keyed
      fallback={<Tablero capitulo={c as Exclude<Capitulo, CapituloCrece>} />}
    >
      {(curva) => <Crece capitulo={curva} />}
    </Show>
  );
}
