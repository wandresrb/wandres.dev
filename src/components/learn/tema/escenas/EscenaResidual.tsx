/** @jsxImportSource @solidjs/web */
import {
  Match,
  Switch,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Arista, Grafo } from "@lib/study/escenas/alg-grafo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { miles } from "@lib/study/escenas/bfs";
import {
  DESTINO,
  EJEMPLOS_RED,
  ORIGEN,
  RED,
  TEXTO_RED,
  avanzarMano,
  claveDe,
  enCamino,
  flechas,
  leerRed,
  libre,
  residualAtascado,
  trazarConstruir,
  trazarCosto,
  trazarFord,
  type Busqueda,
  type FaseFord,
  type PasoConstruir,
  type PasoCosto,
  type PasoFord,
} from "@lib/study/escenas/flujo-maximo";
import type { EstadoArista, EstadoVertice } from "./alg-grafo";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { Lateral, reducido } from "./comun";
import { Fichas, type ItemFicha } from "./expansion-partes";
import { CAMPO_RED, NOTA, RedReal, RedResidual } from "./flujo-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "construir" | "aumento" | "metodo" | "costo";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const ALTO_DOBLE = (ancho: number) => (ancho < 480 ? 236 : 268);

type Linea = { texto: string; fases?: readonly FaseFord[] };

const codigoFord = (retroceso: boolean): Linea[] => [
  { texto: "función flujo_maximo(red, s, t):" },
  {
    texto: "    residual ← copia de las capacidades, con retrocesos en 0",
    fases: ["inicio"],
  },
  { texto: "    valor ← 0", fases: ["inicio"] },
  {
    texto: "    mientras exista un camino p de s a t en residual:",
    fases: ["busca"],
  },
  { texto: "        b ← la menor capacidad residual de p", fases: ["cuello"] },
  { texto: "        para cada arista u → v de p:", fases: ["aplica"] },
  {
    texto: "            residual[u → v] ← residual[u → v] − b",
    fases: ["aplica"],
  },
  retroceso
    ? {
        texto: "            residual[v → u] ← residual[v → u] + b",
        fases: ["aplica"],
      }
    : { texto: "            # falta sumar en el otro sentido: el error" },
  { texto: "        valor ← valor + b", fases: ["aplica"] },
  { texto: "    devolver valor", fases: ["fin"] },
];

const CODIGO_CONSTRUIR = [
  "para cada arista u → v con capacidad c y flujo f:",
  "    si c − f > 0: residual[u → v] ← c − f",
  "    si f > 0:     residual[v → u] ← f",
];

function DosRedes(props: { real: JSX.Element; residual: JSX.Element }) {
  return (
    <div class="grid gap-3 sm:grid-cols-2">
      <div class="flex min-w-0 flex-col gap-1">
        <span class="type-caption text-muted-foreground">
          El agua real (agua/capacidad)
        </span>
        {props.real}
      </div>
      <div class="flex min-w-0 flex-col gap-1">
        <span class="type-caption text-muted-foreground">
          La red residual (lo que aún se puede mover)
        </span>
        {props.residual}
      </div>
    </div>
  );
}

function Construir() {
  let raiz: HTMLDivElement | undefined;
  const g = () => RED;
  const r = usarPasos<PasoConstruir>(
    () => raiz,
    () => trazarConstruir(RED),
  );
  const paso = r.paso;
  const arista = (x: Arista): EstadoArista =>
    paso().foco === x ? { tono: "foco", resaltada: true } : {};
  const lineas = () =>
    CODIGO_CONSTRUIR.map((texto, k) => ({
      texto,
      activa: !r.espera() && Boolean(paso().foco) && k < 3,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <DosRedes
        real={
          <RedReal
            g={g}
            flujo={() => paso().flujo}
            alto={ALTO_DOBLE}
            descripcion={() => "El agua que dejó el voraz."}
            arista={arista}
          />
        }
        residual={
          <RedResidual
            g={g}
            r={() => paso().r}
            camino={() => []}
            alto={ALTO_DOBLE}
            descripcion={() =>
              `Red residual con ${Object.values(paso().r).filter((v) => v > 0).length} aristas.`
            }
          />
        }
      />
      <p class={NOTA}>
        Una arista punteada es de regreso: no es una tubería, es agua que se
        puede cancelar.
      </p>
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

const verCambio = (d: number) => (d > 0 ? `+${d}` : `−${-d}`);

function Ejecucion(props: {
  g: () => Grafo;
  paso: () => PasoFord;
  propio?: (() => readonly string[]) | undefined;
  tocar?: ((v: string) => void) | undefined;
  elegible?: ((v: string) => boolean) | undefined;
}) {
  const p = props.paso;
  const camino = () => props.propio?.() ?? p().camino;
  const arista = (x: Arista): EstadoArista => {
    const c = p().cambios.find((y) => y.arista === x);
    if (c)
      return {
        tono: "foco",
        resaltada: true,
        rotulo: `${p().flujo[claveDe(x)]}/${x.peso} ${verCambio(c.delta)}`,
      };
    return enCamino(camino(), x.a, x.b)
      ? { tono: "foco", resaltada: true }
      : {};
  };
  const vertice = (v: string): EstadoVertice =>
    v === ORIGEN || v === DESTINO
      ? { tono: "hecho", detalle: v === ORIGEN ? "origen" : "destino" }
      : {};
  const verticeResidual = (v: string): EstadoVertice => ({
    ...vertice(v),
    ...(props.propio?.().at(-1) === v
      ? { tono: "foco" as const, detalle: "aquí va tu camino" }
      : {}),
  });
  return (
    <DosRedes
      real={
        <RedReal
          g={props.g}
          flujo={() => p().flujo}
          alto={ALTO_DOBLE}
          descripcion={() =>
            `Agua real de valor ${p().valor}. ${p()
              .cambios.map(
                (c) => `${c.arista.a} a ${c.arista.b} ${verCambio(c.delta)}`,
              )
              .join(", ")}`
          }
          arista={arista}
          vertice={vertice}
        />
      }
      residual={
        <RedResidual
          g={props.g}
          r={() => p().r}
          camino={camino}
          alto={ALTO_DOBLE}
          descripcion={() =>
            camino().length
              ? `Red residual, camino ${flechas(camino())}.`
              : "Red residual."
          }
          vertice={verticeResidual}
          alElegirVertice={props.tocar}
          elegible={props.elegible}
        />
      }
    />
  );
}

function Tabla(props: { paso: () => PasoFord }) {
  const items = (): ItemFicha[] =>
    props.paso().filas.map((f, k) => ({
      clave: f.n,
      texto: `${f.camino.join("→")}  +${f.cuello} = ${f.valor}`,
      estado:
        k === props.paso().filas.length - 1 && props.paso().fase === "aplica"
          ? "foco"
          : "normal",
    }));
  return (
    <Fichas
      titulo="Caminos usados: cuello de botella y valor"
      items={items}
      vacia="Ninguno todavía."
    />
  );
}

function Aumento() {
  let raiz: HTMLDivElement | undefined;
  const g = () => RED;
  const r = usarPasos<PasoFord>(
    () => raiz,
    () =>
      trazarFord(RED, {
        desde: residualAtascado(RED),
        preguntar: true,
        intro:
          "La misma red residual. Antes, el voraz no veía ningún camino de s a t; ahora mira las aristas de regreso.",
      }),
  );
  const paso = r.paso;
  const lineas = () =>
    codigoFord(true).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Valor"
          valor={String(paso().valor)}
          activa={paso().fase === "aplica"}
        />
        <Dato
          nombre="Cuello de botella"
          valor={paso().cuello === undefined ? "—" : String(paso().cuello)}
          activa={paso().fase === "cuello"}
        />
      </div>
      <Ejecucion g={g} paso={paso} />
      <p class={NOTA}>
        Empujar por una arista de regreso resta agua en la tubería real: las dos
        redes cambian a la vez.
      </p>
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

type Modo = Busqueda | "sin-regreso" | "a-mano";

function Metodo() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(RED);
  const [modo, setModo] = createSignal<Modo>("profundidad");
  const [propio, setPropio] = createSignal<readonly string[]>([ORIGEN]);
  const [error, setError] = createSignal("");
  const correr = (d: Grafo, m: Modo): PasoFord[] => {
    if (m === "a-mano")
      return [
        {
          ...trazarFord(d)[0]!,
          texto:
            "Elige tú: toca vértices en la red residual para ir de s a t. Solo se puede seguir por una arista que exista. Al llegar a t, el camino se aplica. Toca el último para deshacer.",
        },
      ];
    return m === "sin-regreso"
      ? trazarFord(d, { retroceso: false })
      : trazarFord(d, { busqueda: m });
  };
  const r = usarPasos<PasoFord>(
    () => raiz,
    () => correr(RED, "profundidad"),
  );
  const paso = r.paso;
  const aMano = () => modo() === "a-mano";

  const cargar = (d: Grafo, m: Modo) => {
    setPropio([ORIGEN]);
    r.cargar(correr(d, m));
  };
  const enviar = (texto: string) => {
    const l = leerRed(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setG(l.grafo);
    cargar(l.grafo, modo());
  };
  const elegible = (v: string) => {
    if (paso().fase === "fin") return false;
    const c = propio();
    return (
      (v === c.at(-1) && c.length > 1) ||
      (!c.includes(v) && libre(paso().r, c.at(-1)!, v) > 0)
    );
  };
  const tocar = (v: string) => {
    const c = propio();
    if (!elegible(v)) return;
    if (v === c.at(-1)) return setPropio(c.slice(0, -1));
    const nuevo = [...c, v];
    if (v !== DESTINO) return setPropio(nuevo);
    const mas = avanzarMano(g(), paso(), nuevo);
    const todos = [...r.pasos().slice(0, r.i() + 1), ...mas];
    setPropio([ORIGEN]);
    r.cargar(todos);
    r.irA(todos.length - 1);
  };
  const lineas = () =>
    codigoFord(modo() !== "sin-regreso").map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Selector
        etiqueta="Cómo se elige el camino"
        opciones={[
          { id: "profundidad", nombre: "En profundidad" },
          { id: "anchura", nombre: "Por capas (BFS)" },
          { id: "sin-regreso", nombre: "Sin regresos: el error" },
          { id: "a-mano", nombre: "Lo elijo yo" },
        ]}
        valor={modo}
        alElegir={(m) => {
          setModo(m);
          cargar(g(), m);
        }}
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Valor"
          valor={String(paso().valor)}
          activa={paso().fase === "aplica"}
        />
        <Dato
          nombre="Cuello de botella"
          valor={paso().cuello === undefined ? "—" : String(paso().cuello)}
          activa={paso().fase === "cuello"}
        />
        <Dato nombre="Caminos usados" valor={String(paso().filas.length)} />
      </div>
      <Ejecucion
        g={g}
        paso={paso}
        propio={aMano() ? propio : undefined}
        tocar={aMano() ? tocar : undefined}
        elegible={aMano() ? elegible : undefined}
      />
      <Tabla paso={paso} />
      <CampoDatos
        etiqueta={CAMPO_RED}
        inicial={TEXTO_RED}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_RED}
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

const CODIGO_COSTO: { texto: string; claves: readonly string[] }[] = [
  { texto: "pasos ← 0", claves: ["diamante"] },
  { texto: "mientras exista un camino:", claves: ["zigzag", "cuenta"] },
  {
    texto: "    p ← camino elegido    # O(V + E)",
    claves: ["zigzag", "medido", "bfs"],
  },
  { texto: "    empujar por p", claves: ["zigzag"] },
  { texto: "    pasos ← pasos + 1", claves: ["medido", "bfs"] },
];

function Costo() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const C_INICIAL = 1000;
  const r = usarPasos<PasoCosto>(
    () => raiz,
    () => trazarCosto(C_INICIAL),
  );
  const paso = r.paso;
  const [error, setError] = createSignal("");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const medida = createMemo<Medida>(() => ({
    forma: "linea",
    marcas: paso().marcas.map(miles),
    ejeX: "C, capacidad de las tuberías anchas",
    ejeY: "caminos",
    series: paso().series,
    log: true,
    compacto: true,
    hasta: paso().hasta,
  }));
  let pintada: unknown;
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      const m = medida();
      const clave = r.pasos();
      return [g, m, clave] as const;
    },
    (next) => {
      if (!next) return;
      const [g, m, clave] = next;
      g.pintar(m, clave !== pintada, !reducido());
      pintada = clave;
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
    const l = leerNumeros(texto, {
      min: 1,
      max: 5000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarCosto(l.valores[0]!));
  };
  const arista = (x: Arista): EstadoArista =>
    enCamino(paso().camino, x.a, x.b) || enCamino(paso().camino, x.b, x.a)
      ? { tono: "foco", resaltada: true }
      : {};
  const lineas = () =>
    CODIGO_COSTO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.claves.includes(paso().clave),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Eligiendo mal"
          valor={paso().ver ? `${miles(paso().malos)} caminos` : "?"}
          activa={paso().clave === "medido"}
        />
        <Dato
          nombre="Con BFS"
          valor={
            paso().clave === "bfs" || paso().clave === "entero"
              ? `${paso().buenos} caminos`
              : "?"
          }
          activa={paso().clave === "bfs"}
        />
      </div>
      <RedReal
        g={() => paso().g}
        flujo={() => paso().flujo}
        alto={(ancho) => (ancho < 480 ? 236 : 260)}
        descripcion={() =>
          `Diamante con capacidad ${paso().C} y un puente de 1 entre a y b.`
        }
        arista={arista}
      />
      <div
        ref={lienzo}
        role="img"
        aria-label="Caminos que hace falta buscar según la capacidad C, medidos, eligiendo el más estrecho y con BFS."
        class="h-[clamp(13rem,28dvh,20rem)] w-full"
      />
      <p class={NOTA}>
        Caminos contados al ejecutar el método aquí mismo. La escala sube de 10
        en 10.
      </p>
      <CampoDatos
        etiqueta="C, de 1 a 5000"
        inicial={String(C_INICIAL)}
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "C = 10", texto: "10" },
          { nombre: "C = 5000", texto: "5000" },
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

export default function EscenaResidual(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Construir />}>
      <Match when={props.capitulo === "aumento"}>
        <Aumento />
      </Match>
      <Match when={props.capitulo === "metodo"}>
        <Metodo />
      </Match>
      <Match when={props.capitulo === "costo"}>
        <Costo />
      </Match>
    </Switch>
  );
}
