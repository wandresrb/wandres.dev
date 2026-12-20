/** @jsxImportSource @solidjs/web */
import { Match, Show, Switch, createMemo, createSignal, flush } from "solid-js";
import {
  aTexto,
  leerAristas,
  type Arista,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  MAPA,
  PRUEBA,
  TRAMPA,
  distanciasReales,
  num,
  par,
  trampaCon,
  verD,
  trazarDijkstra,
  trazarPrueba,
  trazarVuelta,
  type Entrada,
  type FaseDijkstra,
  type OpcionesDijkstra,
  type PasoDijkstra,
  type PasoVuelta,
} from "@lib/study/escenas/dijkstra";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { TablaVertices } from "./bfs-partes";
import {
  CLASE_RAIZ,
  NOTA,
  Regla,
  TablaSalidas,
  altoDe,
  colocacionDe,
  conRotulo,
  type Ficha,
  type Salto,
  type TonoFicha,
  type VistaRegla,
} from "./dijkstra-partes";
import { Selector } from "./rec-partes";

export type Capitulo =
  | "fijar"
  | "cola"
  | "clave"
  | "traza"
  | "vuelta"
  | "prueba"
  | "negativa"
  | "libre";

type Linea = { texto: string; fases?: readonly FaseDijkstra[] };

const VERSION_ARRAY: Linea[] = [
  { texto: "función dijkstra(grafo, origen):" },
  { texto: "    d ← array con nada en cada vértice", fases: ["inicio"] },
  { texto: "    fijado ← array con falso en cada vértice", fases: ["inicio"] },
  { texto: "    d[origen] ← 0", fases: ["inicio"] },
  {
    texto: "    mientras haya un no fijado con d distinto de nada:",
    fases: ["elige", "fin"],
  },
  {
    texto: "        u ← el no fijado con el menor d",
    fases: ["elige", "atendido"],
  },
  { texto: "        fijado[u] ← verdadero", fases: ["atendido"] },
  {
    texto: "        para cada (v, w) en vecinos(grafo, u):",
    fases: ["atendido"],
  },
  { texto: "            relajar(u, v, w)", fases: ["atendido"] },
  { texto: "    devolver d", fases: ["fin"] },
];

const VERSION_COLA: Linea[] = [
  { texto: "función dijkstra(grafo, origen):" },
  { texto: "    d ← array con nada en cada vértice", fases: ["inicio"] },
  { texto: "    padre ← array con nada en cada vértice", fases: ["inicio"] },
  { texto: "    d[origen] ← 0", fases: ["inicio"] },
  { texto: "    cola ← cola de prioridad vacía", fases: ["inicio"] },
  { texto: "    push(cola, (0, origen))", fases: ["inicio"] },
  { texto: "    mientras cola no esté vacía:", fases: ["elige", "fin"] },
  { texto: "        (x, u) ← pop(cola)", fases: ["saca", "vieja", "atendido"] },
  { texto: "        si x > d[u]:", fases: ["saca", "vieja", "atendido"] },
  { texto: "            continuar  # entrada vieja", fases: ["vieja"] },
  {
    texto: "        para cada (v, w) en vecinos(grafo, u):",
    fases: ["mira", "atendido"],
  },
  {
    texto: "            si d[v] es nada o x + w < d[v]:",
    fases: ["mira", "mejora", "no-mejora", "atendido", "reabre"],
  },
  {
    texto: "                d[v] ← x + w",
    fases: ["mejora", "atendido", "reabre"],
  },
  {
    texto: "                padre[v] ← u",
    fases: ["mejora", "atendido", "reabre"],
  },
  {
    texto: "                push(cola, (d[v], v))",
    fases: ["mejora", "atendido", "reabre"],
  },
  { texto: "    devolver d, padre", fases: ["fin"] },
];

const CON_MARCA = VERSION_COLA.flatMap<Linea>((l) =>
  l.texto.includes("si d[v] es nada")
    ? [
        {
          texto: "            si v está fijado: seguir",
          fases: ["bloqueada"],
        },
        l,
      ]
    : [l],
);

type Rotulo = (e: Entrada) => string;

function vistaDe(
  p: PasoDijkstra,
  rotulo: Rotulo,
  destapada = false,
): VistaRegla {
  const callada = Boolean(p.pregunta);
  const fuera = p.fase === "vieja" ? p.fuera : undefined;
  const tonoCola = (e: Entrada): TonoFicha =>
    !callada && e.d > p.d[e.id]! ? "vieja" : "normal";
  const arriba: Ficha[] = p.cola.map((e) => ({
    clave: e.n,
    texto: rotulo(e),
    d: e.d,
    tono: tonoCola(e),
  }));
  if (fuera)
    arriba.push({
      clave: fuera.n,
      texto: rotulo(fuera),
      d: fuera.d,
      tono: "vieja",
    });
  if (p.fase === "saca" && p.fuera && callada)
    arriba.push({
      clave: p.fuera.n,
      texto: rotulo(p.fuera),
      d: p.fuera.d,
      tono: "normal",
    });
  const abajo: Ficha[] = p.fijados
    .filter((e) => !(callada && e.n === p.fuera?.n))
    .map((e) => ({
      clave: e.n,
      texto: rotulo(e),
      d: e.d,
      tono:
        destapada && p.fijadosMal.includes(e.id)
          ? "alerta"
          : e.n === p.fuera?.n && !callada
            ? "foco"
            : "hecho",
    }));
  const salto: Salto[] =
    !callada && p.suma !== undefined && p.w !== undefined && p.u !== undefined
      ? [
          {
            desde: p.suma - p.w,
            hasta: p.suma,
            rotulo: p.w < 0 ? num(p.w) : `+${num(p.w)}`,
            tono:
              p.fase === "bloqueada" || p.fase === "reabre"
                ? "alerta"
                : p.fase === "mejora"
                  ? "foco"
                  : "normal",
          },
        ]
      : [];
  return { arriba, abajo, frente: p.frente, saltos: salto };
}

function estadoVertice(p: PasoDijkstra) {
  const fijados = new Set(p.fijados.map((e) => e.id));
  return (id: string): EstadoVertice => {
    const d = p.d[id] ?? null;
    const u = p.fase === "elige" ? undefined : p.u;
    return {
      tono: p.malas.includes(id)
        ? "alerta"
        : id === u
          ? "foco"
          : fijados.has(id)
            ? "hecho"
            : d !== null
              ? "espera"
              : p.fase === "fin"
                ? "apagado"
                : "normal",
      nota: d === null ? undefined : num(d),
      resaltado: id === p.v && p.fase === "mejora",
      detalle: d === null ? "d es nada" : `d = ${num(d)}`,
    };
  };
}

function estadoArista(p: PasoDijkstra) {
  return (a: Arista): EstadoArista => {
    if (p.fase === "mira" && a.a === p.u && a.b === p.v)
      return conRotulo(a, { tono: "normal", resaltada: true });
    if (a.a === p.u && a.b === p.v) {
      const mala = p.fase === "bloqueada" || p.fase === "reabre";
      return conRotulo(a, {
        tono: mala ? "alerta" : p.fase === "mejora" ? "foco" : "normal",
        resaltada: true,
      });
    }
    if (p.fase === "atendido" && a.a === p.u)
      return conRotulo(a, {
        tono: p.mejorados.includes(a.b) ? "foco" : "normal",
        resaltada: true,
      });
    return conRotulo(a, p.padre[a.b] === a.a ? { tono: "hecha" } : {});
  };
}

const LEYENDA =
  "Arriba espera lo que aún puede cambiar y sale lo de más a la izquierda. La línea marca hasta dónde se ha fijado.";

const decir = (p: PasoDijkstra) =>
  `Cola: ${p.cola.map(par).join(", ") || "vacía"}. Fijados: ${
    p.fijados.map((e) => e.id).join(", ") || "ninguno"
  }.`;

interface Ajuste {
  rotulo: Rotulo;
  codigo: readonly Linea[];
  tituloArriba: string;
  tituloAbajo: string;
  origenLibre: boolean;
  opciones: (g: Grafo) => OpcionesDijkstra;
}

const ETIQUETA_PAR: Rotulo = (e) => par(e);

type CapituloCorrida = "fijar" | "cola" | "clave" | "traza" | "libre";

const AJUSTES: Record<CapituloCorrida, Ajuste> = {
  fijar: {
    rotulo: (e) => e.id,
    codigo: VERSION_ARRAY,
    tituloArriba: "Sin fijar, cada uno en su d",
    tituloAbajo: "Fijados: su distancia es definitiva",
    origenLibre: false,
    opciones: () => ({
      cola: "disminuir",
      detalle: "salida",
      preguntas: { salidas: [1, 3] },
    }),
  },
  cola: {
    rotulo: ETIQUETA_PAR,
    codigo: VERSION_COLA,
    tituloArriba: "Cola: entradas (distancia, vértice)",
    tituloAbajo: "Fijados",
    origenLibre: false,
    opciones: () => ({ preguntas: { vieja: true, relajar: [2] } }),
  },
  clave: {
    rotulo: ETIQUETA_PAR,
    codigo: VERSION_COLA,
    tituloArriba: "Cola: entradas (distancia, vértice)",
    tituloAbajo: "Fijados",
    origenLibre: false,
    opciones: () => ({}),
  },
  traza: {
    rotulo: ETIQUETA_PAR,
    codigo: VERSION_COLA,
    tituloArriba: "Cola: entradas (distancia, vértice)",
    tituloAbajo: "Fijados",
    origenLibre: true,
    opciones: (g) => ({
      detalle: "salida",
      ...(g === MAPA ? { preguntas: { salidas: [3] } } : {}),
    }),
  },
  libre: {
    rotulo: ETIQUETA_PAR,
    codigo: VERSION_COLA,
    tituloArriba: "Cola: entradas (distancia, vértice)",
    tituloAbajo: "Fijados",
    origenLibre: true,
    opciones: () => ({ detalle: "salida", preguntas: { salidas: [1] } }),
  },
};

const LEER = {
  dirigido: true,
  pesos: "si",
  pesoMin: 0,
  pesoMax: 20,
  maxVertices: 7,
  maxAristas: 12,
} as const;

const EJEMPLOS = [
  { nombre: "El del texto", texto: aTexto(MAPA) },
  { nombre: "Atajos", texto: "a->b 9, a->c 1, c->d 1, d->b 1, b->e 2, c->e 9" },
  { nombre: "Empates", texto: "0->1 2, 0->2 2, 1->3 2, 2->3 2" },
  { nombre: "Dos piezas", texto: "0->1 3, 1->2 3, 3->4 1" },
];

const INICIAL = "a->b 6, a->c 2, c->b 3, b->d 1, c->d 7, d->e 2";

const conocido = (g: Grafo) => {
  if (aTexto(g) === aTexto(MAPA)) return MAPA;
  if (aTexto(g) === aTexto(TRAMPA)) return TRAMPA;
  return g;
};

function Corrida(props: { capitulo: CapituloCorrida }) {
  const c = props.capitulo;
  const ajuste = AJUSTES[c];
  let raiz: HTMLDivElement | undefined;
  const primero = () => {
    if (c !== "libre") return MAPA;
    const l = leerAristas(INICIAL, LEER);
    return l.ok ? l.grafo : MAPA;
  };
  const [g, setG] = createSignal<Grafo>(primero());
  const [s, setS] = createSignal(g().vertices[0]!);
  const [modo, setModo] = createSignal<"perezoso" | "disminuir">("disminuir");
  const [error, setError] = createSignal("");

  const pasosDe = () =>
    trazarDijkstra(g(), s(), {
      ...ajuste.opciones(g()),
      ...(c === "clave" ? { cola: modo() } : {}),
    });
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;
  const lanzar = () => r.cargar(pasosDe());
  const vistas = createMemo(() =>
    r.pasos().map((p) => vistaDe(p, ajuste.rotulo)),
  );
  const lineas = () =>
    ajuste.codigo.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER);
    if (!l.ok) return setError(l.error);
    setError("");
    const nuevo = conocido(l.grafo);
    setG(nuevo);
    setS(nuevo.vertices[0]!);
    flush();
    lanzar();
  };
  const elegir = (v: string) => {
    setS(v);
    flush();
    lanzar();
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={c === "clave"}>
        <Selector
          etiqueta="Cuando d[v] mejora y v ya está en la cola"
          opciones={[
            { id: "perezoso", nombre: "Borrado perezoso" },
            { id: "disminuir", nombre: "Disminuir la clave" },
          ]}
          valor={modo}
          alElegir={(m) => {
            setModo(m);
            flush();
            lanzar();
          }}
        />
      </Show>
      <DibujoGrafo
        grafo={g}
        alto={altoDe(g())}
        colocacion={(caja) => colocacionDe(g())(caja)}
        descripcion={() => `Grafo con pesos. ${paso().texto}`}
        vertice={(id) => estadoVertice(paso())(id)}
        arista={(a) => estadoArista(paso())(a)}
        {...(ajuste.origenLibre ? { alElegirVertice: elegir } : {})}
      />
      <Regla
        vistas={vistas}
        i={r.i}
        tituloArriba={ajuste.tituloArriba}
        tituloAbajo={ajuste.tituloAbajo}
        descripcion={() => decir(paso())}
      />
      <div class="grid gap-2 sm:grid-cols-2">
        <Dato
          nombre="Fijados"
          valor={
            paso()
              .fijados.map((e) => e.id)
              .join(", ") || "—"
          }
          activa={paso().fase === "saca" || paso().fase === "atendido"}
        />
        <Show
          when={c === "fijar"}
          fallback={
            <Dato nombre="Entradas metidas" valor={String(paso().entradas)} />
          }
        >
          <Dato
            nombre="Frontera: con d, sin fijar"
            valor={
              paso()
                .cola.map((e) => e.id)
                .join(", ") || "—"
            }
          />
        </Show>
      </div>
      <Show when={c === "traza" || c === "libre"}>
        <TablaSalidas
          filas={() => paso().salidas}
          activa={() => paso().salidas.length - 1}
        />
        <TablaVertices
          nombre="d"
          filas={() =>
            g().vertices.map((v) => ({
              id: v,
              valor: verD(paso().d[v]),
              activa: paso().mejorados.includes(v),
            }))
          }
        />
        <TablaVertices
          nombre="padre"
          filas={() =>
            g().vertices.map((v) => ({
              id: v,
              valor: paso().padre[v] ?? "nada",
            }))
          }
        />
      </Show>
      <p class={NOTA}>
        {ajuste.origenLibre
          ? `El origen es ${s()}; toca otro vértice para empezar desde él. `
          : ""}
        {LEYENDA}
      </p>
      <Show when={c === "libre"}>
        <CampoDatos
          etiqueta="Tu grafo: calles como a->b 4, con pesos de 0 a 20"
          inicial={INICIAL}
          accion="Recorrer"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS}
        />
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

const CODIGO_CAMINO: { texto: string; fases?: readonly string[] }[] = [
  { texto: "función camino(padre, destino):" },
  { texto: "    resultado ← lista vacía", fases: ["arbol"] },
  { texto: "    v ← destino", fases: ["arbol"] },
  { texto: "    mientras v no sea nada:", fases: ["sube", "nada"] },
  { texto: "        agregar v a resultado", fases: ["sube"] },
  { texto: "        v ← padre[v]", fases: ["sube"] },
  { texto: "    invertir resultado", fases: ["invierte"] },
  { texto: "    devolver resultado", fases: ["invierte"] },
];

function vistaVuelta(p: PasoVuelta): VistaRegla {
  const pasados = new Set(p.subida);
  const abajo: Ficha[] = MAPA.vertices.flatMap((v) => {
    const d = p.d[v] ?? null;
    if (d === null) return [];
    return [
      {
        clave: v,
        texto: v,
        d,
        tono:
          v === p.subida.at(-1)
            ? ("foco" as const)
            : pasados.has(v)
              ? ("hecho" as const)
              : ("normal" as const),
      },
    ];
  });
  const saltos: Salto[] = p.subida.slice(1).map((u, k) => {
    const v = p.subida[k]!;
    const ultimo = k === p.subida.length - 2;
    return {
      desde: p.d[v]!,
      hasta: p.d[u]!,
      rotulo: `−${num(p.d[v]! - p.d[u]!)}`,
      tono: ultimo && p.fase === "sube" ? "foco" : "normal",
    };
  });
  return { arriba: [], abajo, frente: null, saltos };
}

function Vuelta() {
  let raiz: HTMLDivElement | undefined;
  const s = "0";
  const [t, setT] = createSignal("4");
  const r = usarPasos(
    () => raiz,
    () => trazarVuelta(MAPA, s, "4"),
  );
  const paso = r.paso;
  const vistas = createMemo(() => r.pasos().map(vistaVuelta));
  const arista = (a: Arista): EstadoArista => {
    const sube = paso().subida;
    const enSubida = sube.some(
      (v, k) => k > 0 && sube[k - 1] === a.b && v === a.a,
    );
    if (enSubida) return { tono: "foco", resaltada: true };
    if (r.espera()) return {};
    return paso().padre[a.b] === a.a
      ? { tono: "hecha", resaltada: true }
      : { tono: "apagada" };
  };
  const vertice = (id: string): EstadoVertice => {
    const d = paso().d[id] ?? null;
    const sube = paso().subida;
    return {
      tono:
        id === sube.at(-1)
          ? "foco"
          : sube.includes(id)
            ? "espera"
            : d === null
              ? "apagado"
              : "normal",
      nota: d === null ? undefined : num(d),
      resaltado: id === sube.at(-1),
    };
  };
  const lineas = () =>
    CODIGO_CAMINO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Dato
        nombre={paso().camino.length ? "Camino" : "Lista, desde el destino"}
        valor={
          (paso().camino.length ? paso().camino : paso().subida).join(", ") ||
          "—"
        }
        activa={paso().fase === "invierte"}
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Destino" valor={t()} />
        <Dato nombre="Pesos sumados" valor={num(paso().suma)} />
      </div>
      <DibujoGrafo
        grafo={() => MAPA}
        alto={altoDe(MAPA)}
        colocacion={colocacionDe(MAPA)}
        descripcion={() => paso().texto}
        vertice={vertice}
        arista={arista}
        alElegirVertice={(v) => {
          setT(v);
          r.cargar(trazarVuelta(MAPA, s, v));
        }}
      />
      <Regla
        vistas={vistas}
        i={r.i}
        tituloArriba="Cada salto vuelve al padre"
        tituloAbajo="Cada vértice en su distancia final"
        descripcion={() =>
          `Regla de distancias. Lista desde el destino: ${paso().subida.join(", ") || "vacía"}.`
        }
      />
      <TablaVertices
        nombre="padre"
        filas={() =>
          MAPA.vertices.map((v) => ({
            id: v,
            valor: r.espera() ? "?" : (paso().padre[v] ?? "nada"),
            activa: paso().subida.at(-2) === v,
          }))
        }
      />
      <p class={NOTA}>Toca un vértice para elegir otro destino.</p>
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

function Prueba() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarPrueba(PRUEBA, "0", "2"),
  );
  const paso = r.paso;
  const vistas = createMemo<VistaRegla[]>(() =>
    r.pasos().map((p) => {
      const dv = p.d[p.v]!;
      const arriba: Ficha[] = [
        { clave: "v", texto: `d[${p.v}]`, d: dv, tono: "foco" },
      ];
      const saltos: Salto[] = [];
      if (
        p.y !== undefined &&
        p.hastaY !== undefined &&
        p.total !== undefined
      ) {
        arriba.push(
          { clave: "y", texto: `d[${p.y}]`, d: p.d[p.y]!, tono: "normal" },
          { clave: "h", texto: `hasta ${p.y}`, d: p.hastaY, tono: "normal" },
          { clave: "t", texto: "total", d: p.total, tono: "hecho" },
        );
        saltos.push({
          desde: p.hastaY,
          hasta: p.total,
          rotulo: `+${num(p.total - p.hastaY)}`,
          tono: "normal",
        });
      }
      return { arriba, abajo: [], frente: dv, saltos };
    }),
  );
  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    return {
      tono:
        id === p.v
          ? "foco"
          : id === p.y
            ? "espera"
            : p.fijados.includes(id)
              ? "hecho"
              : "normal",
      nota:
        p.d[id] === null || p.d[id] === undefined ? undefined : num(p.d[id]!),
      detalle: p.fijados.includes(id) ? "fijado" : "sin fijar",
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const c = paso().camino;
    if (c.some((v, k) => k > 0 && a.a === c[k - 1] && a.b === v))
      return {
        tono: a.a === paso().x && a.b === paso().y ? "foco" : "hecha",
        resaltada: true,
      };
    return {};
  };
  const codigo = () => {
    const p = paso();
    const dv = p.d[p.v]!;
    return [
      { texto: "# el invariante", activa: false },
      {
        texto: "cada u fijado tiene d[u] igual a su distancia real",
        activa: p.fase !== "cruce",
      },
      { texto: "", activa: false },
      { texto: "# la cadena, con este camino", activa: false },
      {
        texto: "d[v] ≤ d[y] ≤ peso hasta y ≤ peso total",
        activa: p.fase === "cruce",
      },
      {
        texto:
          p.y === undefined
            ? ""
            : `${dv} ≤ ${num(p.d[p.y]!)} ≤ ${num(p.hastaY!)} ≤ ${num(p.total!)}`,
        activa: p.fase === "cruce" && !r.espera(),
      },
    ];
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <DibujoGrafo
        grafo={() => PRUEBA}
        alto={altoDe(PRUEBA)}
        colocacion={colocacionDe(PRUEBA)}
        descripcion={() => paso().texto}
        vertice={vertice}
        arista={arista}
      />
      <Regla
        vistas={vistas}
        i={r.i}
        tituloArriba="La cadena, puesta en la regla"
        descripcion={() => paso().texto}
      />
      <p class={NOTA}>
        Gris: fijados. Cada camino distinto acaba a la derecha de la línea:
        ninguno baja de d[{paso().v}].
      </p>
      <Lateral ancla={() => raiz} codigo={codigo}>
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

const LEER_NEGATIVOS = {
  dirigido: true,
  pesos: "si",
  pesoMin: -9,
  pesoMax: 20,
  maxVertices: 7,
  maxAristas: 12,
} as const;

const EJEMPLOS_NEGATIVOS = [
  { nombre: "La trampa", texto: aTexto(TRAMPA) },
  {
    nombre: "Más largo",
    texto: "0->1 1, 0->2 2, 1->3 1, 2->1 -2, 3->4 1",
  },
  { nombre: "Ciclo que resta", texto: "0->1 1, 1->2 -3, 2->1 1, 1->3 1" },
];

const PESOS = ["-1", "-3", "-4"] as const;
type Peso = (typeof PESOS)[number];

type Marca = "marca" | "reabre";

function Negativa() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(TRAMPA);
  const [peso, setPeso] = createSignal<Peso | "">("-4");
  const [marca, setMarca] = createSignal<Marca>("marca");
  const [error, setError] = createSignal("");
  const pasosDe = () =>
    trazarDijkstra(g(), g().vertices[0]!, {
      marca: marca() === "marca",
      ...(peso() === "-4" ? { preguntas: { relajar: [2] } } : {}),
    });
  const r = usarPasos(
    () => raiz,
    () => pasosDe(),
  );
  const paso = r.paso;
  const vistas = createMemo(() => {
    const pasos = r.pasos();
    const destape = pasos.findIndex((p) =>
      ["bloqueada", "reabre", "fin"].includes(p.fase),
    );
    return pasos.map((p, k) => vistaDe(p, ETIQUETA_PAR, k >= destape));
  });
  const reales = createMemo(() => distanciasReales(g(), g().vertices[0]!));
  const lanzar = () => r.cargar(pasosDe());
  const acabo = () => paso().fase === "fin";
  const veredicto = () => {
    const p = paso();
    if (!acabo()) return "—";
    if (reales().ciclo) return "No existe";
    return p.malas.length ? `Mal: ${p.malas.join(", ")}` : "Bien";
  };
  const lineas = () =>
    (marca() === "marca" ? CON_MARCA : VERSION_COLA).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const enviar = (texto: string) => {
    const l = leerAristas(texto, LEER_NEGATIVOS);
    if (!l.ok) return setError(l.error);
    setError("");
    setPeso(aTexto(l.grafo) === aTexto(TRAMPA) ? "-4" : "");
    setG(conocido(l.grafo));
    flush();
    lanzar();
  };
  const textoInicial = aTexto(TRAMPA);

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Selector
        etiqueta="Peso de la arista 2→1"
        opciones={PESOS.map((p) => ({ id: p, nombre: num(Number(p)) }))}
        valor={() => peso() as Peso}
        alElegir={(p) => {
          setPeso(p);
          setG(p === "-4" ? TRAMPA : trampaCon(Number(p)));
          flush();
          lanzar();
        }}
      />
      <Selector
        etiqueta="Qué pasa con lo fijado"
        opciones={[
          { id: "marca", nombre: "No se toca" },
          { id: "reabre", nombre: "Se reabre" },
        ]}
        valor={marca}
        alElegir={(m) => {
          setMarca(m);
          lanzar();
        }}
      />
      <DibujoGrafo
        grafo={g}
        alto={altoDe(g())}
        colocacion={(caja) => colocacionDe(g())(caja)}
        descripcion={() => `Grafo con pesos negativos. ${paso().texto}`}
        vertice={(id) => estadoVertice(paso())(id)}
        arista={(a) => estadoArista(paso())(a)}
      />
      <Regla
        vistas={vistas}
        i={r.i}
        tituloArriba="Cola: entradas (distancia, vértice)"
        tituloAbajo="Fijados"
        descripcion={() => decir(paso())}
      />
      <TablaVertices
        nombre="d"
        filas={() =>
          g().vertices.map((v) => ({
            id: v,
            valor: verD(paso().d[v]),
            activa: acabo() && paso().malas.includes(v),
          }))
        }
      />
      <TablaVertices
        nombre="Distancia real"
        filas={() =>
          g().vertices.map((v) => ({
            id: v,
            valor: acabo() && !reales().ciclo ? verD(reales().d[v]) : "—",
          }))
        }
      />
      <Dato nombre="¿d es correcto?" valor={veredicto()} activa={acabo()} />
      <Show when={paso().retrocede}>
        <p role="status" class="m-0 type-caption text-destructive">
          Salió algo a la izquierda de la línea: Dijkstra prometía que eso no
          pasaría.
        </p>
      </Show>
      <p class={NOTA}>
        Una ficha con borde punteado y rojo está fijada con una distancia falsa.
      </p>
      <CampoDatos
        etiqueta="Tu grafo: calles como a->b -2, con pesos de −9 a 20"
        inicial={textoInicial}
        accion="Recorrer"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_NEGATIVOS}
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

export default function EscenaRegla(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Corrida capitulo={c as CapituloCorrida} />}>
      <Match when={c === "vuelta"}>
        <Vuelta />
      </Match>
      <Match when={c === "prueba"}>
        <Prueba />
      </Match>
      <Match when={c === "negativa"}>
        <Negativa />
      </Match>
    </Switch>
  );
}
