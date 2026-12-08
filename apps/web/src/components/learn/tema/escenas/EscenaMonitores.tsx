/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  colocarRejilla,
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  RED,
  coberturaDoble,
  coberturaOptima,
  comparten,
  numero,
  pasosLibres,
  sinCubrir,
  trazarDoble,
  trazarPruebaCobertura,
  trazarTodos,
  trazarVoraz,
  type FaseRed,
  type PasoRed,
} from "@lib/study/escenas/aproximacion";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Regla, type Carril } from "./aproximacion-partes";
import { Lateral } from "./comun";

export type Capitulo =
  "colocar" | "todos" | "cota" | "doble" | "prueba" | "voraz";

type Red = Exclude<Capitulo, "todos">;

const CELDAS: Record<string, readonly [number, number]> = {
  a: [0, 0],
  b: [2, 0],
  c: [0, 2],
  d: [2, 2],
  e: [4, 2],
  f: [2, 3],
};

const ESTRELLA = "★";

const OPCIONES = { pesos: "no", maxVertices: 8, maxAristas: 12 } as const;

function leer(texto: string) {
  const l = leerAristas(texto, OPCIONES);
  if (l.ok && !l.grafo.aristas.length)
    return {
      ok: false as const,
      error: "Escribe al menos una arista, como a-b.",
    };
  return l;
}

const inicial = (): Grafo => {
  const l = leer(RED);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  colocar: [
    { nombre: "La red", texto: RED },
    { nombre: "Estrella", texto: "c-a, c-b, c-d, c-e" },
    { nombre: "Ciclo", texto: "a-b, b-c, c-d, d-e, e-f, f-a" },
  ],
  todos: [
    { nombre: "La red", texto: RED },
    { nombre: "Estrella", texto: "c-a, c-b, c-d, c-e" },
    { nombre: "Ciclo", texto: "a-b, b-c, c-d, d-e, e-f, f-a" },
  ],
  cota: [
    { nombre: "La red", texto: RED },
    { nombre: "Triángulo", texto: "a-b, b-c, a-c" },
    { nombre: "Ciclo", texto: "a-b, b-c, c-d, d-e, e-f, f-a" },
  ],
  doble: [
    { nombre: "La red", texto: RED },
    { nombre: "Otro orden", texto: "a-c, d-e, a-b, b-d, c-d, e-f, c-f" },
    { nombre: "Estrella", texto: "c-a, c-b, c-d, c-e" },
    { nombre: "Triángulo", texto: "a-b, b-c, a-c" },
  ],
  prueba: [
    { nombre: "La red", texto: RED },
    { nombre: "Otro orden", texto: "a-c, d-e, a-b, b-d, c-d, e-f, c-f" },
    { nombre: "Estrella", texto: "c-a, c-b, c-d, c-e" },
  ],
  voraz: [
    { nombre: "La red", texto: RED },
    {
      nombre: "Aquí pierde",
      texto: "e-f, d-h, a-f, a-h, a-d, c-h, b-d, c-f, b-e",
    },
    { nombre: "Ciclo", texto: "a-b, b-c, c-d, d-e, e-f, f-a" },
  ],
};

const COMPROBAR = [
  { texto: "función bastan(C, enlaces):" },
  { texto: "    para cada enlace (u, v) en enlaces:" },
  { texto: "        si u no está en C y v no está en C:", clave: "falta" },
  { texto: "            devolver falso", clave: "falta" },
  { texto: "    devolver verdadero", clave: "sirve" },
];

const COTA = [
  { texto: "M ← las aristas que tocaste" },
  { texto: "si dos aristas de M comparten un vértice:", clave: "alerta" },
  { texto: "    rechazar la nueva", clave: "alerta" },
  { texto: "OPT ≥ |M|", clave: "sirve" },
];

const TODOS = [
  { texto: "función exacta(aristas):" },
  { texto: "    para cada tamaño k desde 0:", clave: "busca" },
  { texto: "        para cada grupo C de k vértices:", clave: "busca" },
  { texto: "            si C toca todas las aristas:", clave: "busca" },
  { texto: "                devolver C", clave: "fin" },
];

const CODIGO: Record<
  "doble" | "prueba" | "voraz",
  { texto: string; fases?: readonly FaseRed[] }[]
> = {
  doble: [
    { texto: "función cobertura(aristas):" },
    { texto: "    C ← conjunto vacío", fases: ["inicio"] },
    { texto: "    para cada arista (u, v) en aristas:", fases: ["mira"] },
    {
      texto: "        si u no está en C y v no está en C:",
      fases: ["mira", "salta"],
    },
    { texto: "            agregar u a C", fases: ["agrega"] },
    { texto: "            agregar v a C", fases: ["agrega"] },
    { texto: "    devolver C", fases: ["fin"] },
  ],
  prueba: [
    { texto: "M ← aristas que el bucle eligió", fases: ["elegidas"] },
    { texto: "OPT ≥ |M|", fases: ["obliga", "cota"] },
    { texto: "|C| = 2 × |M|", fases: ["doble"] },
    { texto: "|C| = 2 × |M| ≤ 2 × OPT", fases: ["junta", "razon"] },
    { texto: "C toca todas las aristas", fases: ["valida"] },
  ],
  voraz: [
    { texto: "función voraz(aristas):" },
    { texto: "    C ← conjunto vacío", fases: ["inicio"] },
    { texto: "    mientras quede una arista sin cubrir:", fases: ["mira"] },
    {
      texto: "        v ← vértice con más aristas sin cubrir",
      fases: ["mira"],
    },
    { texto: "        agregar v a C", fases: ["elige"] },
    { texto: "    devolver C", fases: ["compara", "fin"] },
  ],
};

const trazar = (c: Red, g: Grafo): PasoRed[] => {
  if (c === "doble") return trazarDoble(g);
  if (c === "prueba") return trazarPruebaCobertura(g);
  if (c === "voraz") return trazarVoraz(g);
  return pasosLibres(g);
};

const nombreDe = (x: Arista) => `${x.a}-${x.b}`;
const claves = (g: Grafo) => g.aristas.map(nombreDe).sort().join();
const CLAVES_RED = claves(inicial());
const enLista = (xs: readonly string[]) => xs.join(", ");

function Red(props: { capitulo: Red }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const libre = c === "colocar" || c === "cota";
  const [grafo, setGrafo] = createSignal(inicial());
  const [error, setError] = createSignal("");
  const [tocados, setTocados] = createSignal<readonly string[]>([]);
  const [marcadas, setMarcadas] = createSignal<readonly Arista[]>([]);
  const [rechazo, setRechazo] = createSignal<
    { nueva: Arista; contra: Arista } | undefined
  >();
  const r = usarPasos(
    () => raiz,
    () => trazar(c, grafo()),
  );
  const paso = r.paso;
  const opt = createMemo(() => coberturaOptima(grafo()).vertices);
  const doble = createMemo(() => coberturaDoble(grafo()));

  const C = () => (c === "colocar" ? tocados() : paso().C);
  const visible = () => (r.espera() ? undefined : paso().optimo);
  const sin = createMemo(() => sinCubrir(grafo(), C()).length);
  const cotaLibre = () => marcadas().length;

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setGrafo(l.grafo);
    setTocados([]);
    setMarcadas([]);
    setRechazo();
    r.cargar(trazar(c, l.grafo));
  };

  const alternarVertice = (v: string) =>
    setTocados(
      tocados().includes(v)
        ? tocados().filter((x) => x !== v)
        : [...tocados(), v],
    );
  const alternarArista = (x: Arista) => {
    if (marcadas().includes(x)) {
      setRechazo();
      return setMarcadas(marcadas().filter((y) => y !== x));
    }
    const contra = marcadas().find((y) => comparten(x, y));
    if (contra) return setRechazo({ nueva: x, contra });
    setRechazo();
    setMarcadas([...marcadas(), x]);
  };

  const vertice = (v: string): EstadoVertice => {
    const p = paso();
    const enC = C().includes(v);
    const enOpt = visible()?.includes(v) ?? false;
    const grado = p.grados?.[v];
    return {
      tono: p.foco === v ? "foco" : enOpt ? "espera" : enC ? "hecho" : "normal",
      nota: enOpt ? ESTRELLA : grado ? String(grado) : undefined,
      resaltado: p.foco === v,
      detalle: enC ? "dentro" : "fuera",
    };
  };

  const arista = (x: Arista): EstadoArista => {
    const p = paso();
    const dentro = new Set(C());
    if (rechazo()?.nueva === x) return { tono: "alerta" };
    if (marcadas().includes(x)) return { tono: "hecha", resaltada: true };
    if (p.arista === x)
      return { tono: "foco", resaltada: !r.espera() && p.M.includes(x) };
    if (p.M.includes(x)) return { tono: "hecha", resaltada: true };
    if (dentro.has(x.a) || dentro.has(x.b)) return { tono: "hecha" };
    if (p.fase === "revela" && c === "colocar") return { tono: "alerta" };
    return {};
  };

  const carriles = (): Carril[] => {
    const p = paso();
    const o = visible()?.length;
    const n = C().length;
    if (c === "colocar")
      return [
        { nombre: "Tus monitores", valor: n, tono: "resultado" },
        { nombre: "El mínimo", valor: o, tono: "base" },
      ];
    if (c === "cota")
      return [
        { nombre: "Tu cota", valor: cotaLibre(), tono: "resultado" },
        { nombre: "Óptimo", valor: o, tono: "base" },
      ];
    if (c === "voraz")
      return [
        { nombre: "Voraz", valor: n, tono: "resultado" },
        {
          nombre: "Factor 2",
          valor: p.fase === "fin" ? p.doble : undefined,
          tono: "base",
        },
        { nombre: "Óptimo", valor: o, tono: "base" },
      ];
    return [
      { nombre: "|C| del bucle", valor: n, tono: "resultado" },
      { nombre: "Cota |M|", valor: p.cota ?? p.M.length, tono: "base" },
      { nombre: "Óptimo", valor: o, tono: "base" },
      {
        nombre: "2 × OPT",
        valor: o === undefined ? undefined : 2 * o,
        tono: "limite",
      },
    ];
  };

  const razon = () => {
    const o = visible()?.length;
    return o && !sin() ? numero(C().length / o) : "?";
  };

  const textoColocar = () => {
    const n = tocados().length;
    const faltan = sinCubrir(grafo(), tocados());
    if (paso().fase === "revela") {
      const mejor = `Probando todos los grupos, el mínimo es ${opt().length}: ${enLista(opt())}.`;
      if (faltan.length) return `${mejor} Lo tuyo aún deja enlaces sin cubrir.`;
      return n === opt().length
        ? `${mejor} Lo encontraste: nadie puede hacerlo con menos.`
        : `${mejor} Llevas ${n}. Cuesta verlo a ojo, y esta red es pequeña.`;
    }
    if (!n)
      return "Toca un router para ponerle un monitor. Toca otra vez para quitarlo.";
    if (faltan.length)
      return `${n} ${n === 1 ? "monitor" : "monitores"}. Faltan: ${enLista(faltan.map(nombreDe))}.`;
    return `Cubres todos con ${n}. ¿Se puede con menos? Quita uno y mira.`;
  };

  const textoCota = () => {
    const k = cotaLibre();
    const no = rechazo();
    if (paso().fase === "revela")
      return `El óptimo es ${opt().length}. Tu cota dice ${k}, y se obtuvo sin buscar nada. Ninguna cota así lo supera.`;
    if (no)
      return `${nombreDe(no.nueva)} comparte vértice con ${nombreDe(no.contra)}: un solo monitor paga las dos, así que no obligan a dos.`;
    if (!k)
      return "Toca un enlace. Toda cobertura debe poner un monitor en uno de sus extremos.";
    return `${k} ${k === 1 ? "enlace obliga" : "enlaces sin vértices comunes obligan"} a ${k} ${k === 1 ? "monitor" : "monitores distintos"}: toda cobertura usa al menos ${k}. Busca otro que no toque estos.`;
  };

  const lineas = () => {
    if (c === "colocar") {
      const clave = sin() ? "falta" : "sirve";
      return COMPROBAR.map((l) => ({
        texto: l.texto,
        activa: l.clave === clave,
      }));
    }
    if (c === "cota") {
      const clave = rechazo() ? "alerta" : cotaLibre() ? "sirve" : "";
      return COTA.map((l) => ({ texto: l.texto, activa: l.clave === clave }));
    }
    return CODIGO[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  };

  const descripcion = () =>
    `Grafo de ${grafo().vertices.length} vértices y ${grafo().aristas.length} aristas. Elegidos: ${enLista(C()) || "ninguno"}. Quedan ${sin()} aristas sin cubrir.`;
  const rejilla = (caja: Caja) => colocarRejilla(CELDAS, caja);
  const maximo = () =>
    Math.max(2 * opt().length, doble().C.length, grafo().vertices.length);

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <DibujoGrafo
        grafo={grafo}
        descripcion={descripcion}
        colocacion={claves(grafo()) === CLAVES_RED ? rejilla : undefined}
        vertice={vertice}
        arista={arista}
        alElegirVertice={c === "colocar" ? alternarVertice : undefined}
        alElegirArista={c === "cota" ? alternarArista : undefined}
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={c !== "cota"}
          fallback={
            <Dato nombre="OPT es al menos" valor={String(cotaLibre())} activa />
          }
        >
          <Dato
            nombre="Enlaces sin cubrir"
            valor={String(sin())}
            activa={sin() === 0}
          />
          <Show
            when={c !== "colocar"}
            fallback={<Dato nombre="Monitores" valor={String(C().length)} />}
          >
            <Dato nombre="Razón medida" valor={razon()} />
          </Show>
        </Show>
      </div>
      <Show when={visible()}>
        <p class="m-0 type-caption text-muted-foreground">
          {ESTRELLA} marca un grupo mínimo, hallado probando todos.
        </p>
      </Show>
      <Regla carriles={carriles} maximo={maximo} />
      <CampoDatos
        etiqueta="Tus enlaces, en orden"
        inicial={RED}
        accion="Usar esta red"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Show
          when={!libre}
          fallback={
            <p aria-live="polite" class="m-0 min-h-16 type-body">
              {c === "colocar" ? textoColocar() : textoCota()}
            </p>
          }
        >
          <Relato
            paso={paso}
            espera={r.espera}
            aviso={r.aviso}
            responder={r.responder}
            corriendo={r.corriendo}
          />
        </Show>
      </Lateral>
    </div>
  );
}

function Todos() {
  let raiz: HTMLDivElement | undefined;
  let caja: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarTodos(inicial()),
  );
  const ancho = usarAncho(() => caja);
  const paso = r.paso;
  const columnas = () => 2 ** Math.ceil(Math.log2(paso().celdas) / 2);
  const filas = () => Math.ceil(paso().celdas / columnas());
  const celda = () => Math.min(36, Math.floor(ancho() / columnas()));
  const x0 = () => (ancho() - celda() * columnas()) / 2;
  const indices = createMemo(() =>
    Array.from({ length: paso().celdas }, (_, k) => k),
  );

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarTodos(l.grafo));
  };
  const clave = () => (paso().hallada ? "fin" : "busca");
  const lineas = () =>
    TODOS.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.clave === clave(),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div ref={caja} class="w-full">
        <svg
          role="img"
          aria-label={`${paso().celdas} casillas, una por grupo de routers. Probadas ${paso().probados}.`}
          viewBox={`0 0 ${ancho()} ${filas() * celda()}`}
          class="block h-auto w-full text-foreground"
        >
          <For each={indices()}>
            {(k) => {
              const probada = () => k < paso().probados;
              const hallada = () => paso().hallada && k === paso().probados - 1;
              const nueva = () => k >= paso().total;
              const x = () => x0() + (k % columnas()) * celda();
              const y = () => Math.floor(k / columnas()) * celda();
              return (
                <g>
                  <rect
                    x={x() + 1}
                    y={y() + 1}
                    width={Math.max(1, celda() - 2)}
                    height={Math.max(1, celda() - 2)}
                    rx={Math.min(6, celda() / 4)}
                    stroke-width="1"
                    stroke-dasharray={nueva() ? "2 2" : undefined}
                    class={
                      hallada()
                        ? "fill-gold stroke-gold"
                        : probada()
                          ? "fill-foreground/35 stroke-transparent"
                          : "fill-transparent stroke-border"
                    }
                  />
                  <Show when={hallada()}>
                    <circle
                      cx={x() + celda() / 2}
                      cy={y() + celda() / 2}
                      r={Math.max(2, celda() / 6)}
                      class="fill-background"
                    />
                  </Show>
                </g>
              );
            }}
          </For>
        </svg>
      </div>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Routers" valor={String(paso().n)} />
        <Dato nombre="Grupos" valor={paso().totalTexto} activa={paso().n > 8} />
        <Dato
          nombre="Grupos mirados"
          valor={String(paso().probados)}
          activa={paso().hallada}
        />
        <Dato
          nombre="El menor que sirve"
          valor={paso().optimo?.join(", ") ?? "?"}
        />
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Gris: grupo mirado que no sirve. Con punto: el primero que toca todos
        los enlaces.
      </p>
      <CampoDatos
        etiqueta="Tus enlaces"
        inicial={RED}
        accion="Usar esta red"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS.todos}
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

export default function EscenaMonitores(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo !== "todos"} fallback={<Todos />}>
      <Red capitulo={props.capitulo as Red} />
    </Show>
  );
}
