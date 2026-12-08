/** @jsxImportSource @solidjs/web */
import { Match, Show, Switch } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { Arista } from "@lib/study/escenas/alg-grafo";
import { caminosSimples } from "@lib/study/escenas/bfs";
import {
  MAPA,
  distanciasReales,
  extender,
  libretaInicial,
  num,
  pesoDeCamino,
  relajarArista,
  textoDe,
  trazarGuion,
  trazarRutas,
  type Efecto,
  type Libreta,
} from "@lib/study/escenas/dijkstra";
import { BOTON, Lateral } from "./comun";
import { Dato, Relato, usarPasos } from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import {
  CLASE_RAIZ,
  NOTA,
  Regla,
  altoDe,
  colocacionDe,
  type Ficha,
  type Salto,
  type VistaRegla,
} from "./dijkstra-partes";

export type Capitulo = "rutas" | "relajar" | "mano";

const ORIGEN = "0";
const DESTINO = "4";

const enRuta = (a: Arista, c: readonly string[]) =>
  c.some((v, k) => k > 0 && a.a === c[k - 1] && a.b === v);

const CODIGO_PESO = [
  "función peso(camino):",
  "    total ← 0",
  "    para cada arista de camino:",
  "        total ← total + su peso",
  "    devolver total",
];

function Rutas() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarRutas(MAPA, ORIGEN, DESTINO),
  );
  const paso = r.paso;
  const [ruta, setRuta] = createSignal<readonly string[]>([ORIGEN]);
  const [mejor, setMejor] = createSignal<number>();
  const [aviso, setAviso] = createSignal("");
  const ultimo = () => ruta().at(-1)!;
  const llego = () => ultimo() === DESTINO;
  const minutos = () => pesoDeCamino(MAPA, ruta());

  const tocar = (v: string) => {
    if (v === ORIGEN || llego()) {
      setRuta([ORIGEN]);
      setAviso("");
      if (v === ORIGEN) return;
    }
    const nueva = extender(MAPA, ruta(), v);
    if (!nueva) {
      setAviso(`No hay calle de ${ultimo()} a ${v}.`);
      return;
    }
    setAviso("");
    setRuta(nueva);
    if (v === DESTINO) {
      const total = pesoDeCamino(MAPA, nueva);
      const antes = mejor();
      if (antes === undefined || total < antes) setMejor(total);
    }
  };
  const siguientes = createMemo(() =>
    MAPA.vertices.filter((v) => extender(MAPA, ruta(), v)),
  );
  const vertice = (id: string): EstadoVertice => ({
    tono:
      id === ultimo()
        ? "foco"
        : ruta().includes(id)
          ? "hecho"
          : !llego() && siguientes().includes(id)
            ? "espera"
            : id === "5"
              ? "apagado"
              : "normal",
    detalle: ruta().includes(id)
      ? "en tu ruta"
      : siguientes().includes(id)
        ? "puedes seguir por aquí"
        : "",
  });
  const arista = (a: Arista): EstadoArista =>
    enRuta(a, ruta())
      ? { tono: "foco", resaltada: true }
      : enRuta(a, paso().resaltar)
        ? { tono: "hecha", resaltada: true }
        : {};
  const lineas = () =>
    CODIGO_PESO.map((texto, k) => ({
      texto,
      activa: !r.espera() && (llego() ? k === 4 : ruta().length > 1 && k === 3),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Dato nombre="Tu ruta" valor={ruta().join(" → ")} activa={llego()} />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Calles" valor={String(ruta().length - 1)} />
        <Dato nombre="Minutos" valor={String(minutos())} activa={llego()} />
        <Dato
          nombre="Tu mejor marca"
          valor={mejor() === undefined ? "—" : String(mejor())}
        />
      </div>
      <DibujoGrafo
        grafo={() => MAPA}
        alto={altoDe(MAPA)}
        colocacion={colocacionDe(MAPA)}
        descripcion={() =>
          `Mapa de 6 cruces. Tu ruta va por ${ruta().join(", ")} y suma ${minutos()} minutos.`
        }
        vertice={vertice}
        arista={arista}
        alElegirVertice={tocar}
      />
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class={BOTON}
          disabled={ruta().length < 2}
          onClick={() => {
            setRuta([ORIGEN]);
            setAviso("");
          }}
        >
          Empezar otra ruta
        </button>
        <p role="status" class={NOTA}>
          {aviso() ||
            (llego()
              ? `Llegaste al ${DESTINO} en ${minutos()} minutos.`
              : `Sigue por un cruce con borde dorado. Destino: ${DESTINO}.`)}
        </p>
      </div>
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

const CODIGO_RELAJAR: { texto: string; en?: readonly Efecto[] }[] = [
  { texto: "función relajar(u, v, w):" },
  {
    texto: "    si d[v] es nada o d[u] + w < d[v]:",
    en: ["mejora", "no-mejora", "sin-camino"],
  },
  { texto: "        d[v] ← d[u] + w", en: ["mejora"] },
];

function fichasDe(lib: Libreta, foco: string | undefined): Ficha[] {
  return Object.entries(lib.d).flatMap(([id, d]) =>
    d === null || d === undefined
      ? []
      : [
          {
            clave: id,
            texto: id,
            d,
            tono: id === foco ? ("foco" as const) : ("normal" as const),
          },
        ],
  );
}

const saltoDe = (
  a: Arista | undefined,
  du: number | null | undefined,
  efecto: Efecto | undefined,
): Salto[] =>
  a && efecto && efecto !== "sin-camino" && du !== null && du !== undefined
    ? [
        {
          desde: du,
          hasta: du + (a.peso ?? 1),
          rotulo: `+${num(a.peso ?? 1)}`,
          tono: efecto === "mejora" ? "foco" : "normal",
        },
      ]
    : [];

const TECHO = Math.max(
  ...MAPA.vertices.flatMap((v) =>
    caminosSimples(MAPA, ORIGEN, v).map((c) => pesoDeCamino(MAPA, c)),
  ),
);
const RANGO = [0, TECHO] as const;

const sinCamino = (lib: Libreta) =>
  MAPA.vertices.filter((v) => lib.d[v] === null);

function vertices(lib: Libreta, u?: string, v?: string) {
  return (id: string): EstadoVertice => {
    const d = lib.d[id] ?? null;
    return {
      tono:
        id === v
          ? "foco"
          : id === u
            ? "espera"
            : d === null
              ? "normal"
              : "hecho",
      nota: d === null ? undefined : num(d),
      detalle: d === null ? "d es nada" : `d = ${num(d)}`,
    };
  };
}

function Relajar() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () =>
      trazarGuion(
        MAPA,
        ORIGEN,
        [
          ["3", "4"],
          ["0", "1"],
          ["0", "2"],
          ["2", "1"],
          ["0", "1"],
        ],
        [3],
      ),
  );
  const paso = r.paso;
  const vistas = createMemo<VistaRegla[]>(() =>
    r.pasos().map((p) => ({
      arriba: fichasDe(
        p.libreta,
        p.efecto === "mejora" ? p.arista?.b : undefined,
      ),
      abajo: [],
      frente: null,
      saltos: saltoDe(p.arista, p.du, p.efecto),
    })),
  );
  const arista = (a: Arista): EstadoArista =>
    a === paso().arista
      ? {
          tono: paso().efecto === "mejora" ? "foco" : "normal",
          resaltada: true,
        }
      : {};
  const lineas = () =>
    CODIGO_RELAJAR.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.en?.includes(paso().efecto as Efecto) ?? false),
    }));
  const a = () => paso().arista;
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <DibujoGrafo
        grafo={() => MAPA}
        alto={altoDe(MAPA)}
        colocacion={colocacionDe(MAPA)}
        descripcion={() => paso().texto}
        vertice={(id) =>
          vertices(paso().libreta, a()?.a, r.espera() ? undefined : a()?.b)(id)
        }
        arista={arista}
      />
      <Regla
        vistas={vistas}
        i={r.i}
        rango={() => RANGO}
        tituloArriba="La regla: cada vértice en su d"
        descripcion={() =>
          `Regla de distancias. ${fichasDe(paso().libreta, undefined)
            .map((f) => `${f.texto} en ${num(f.d)}`)
            .join(", ")}.`
        }
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="d[u]"
          valor={
            paso().du === undefined
              ? "—"
              : paso().du === null
                ? "nada"
                : num(paso().du!)
          }
        />
        <Dato nombre="w" valor={a() ? num(a()!.peso!) : "—"} />
        <Dato
          nombre="Aún en nada"
          valor={sinCamino(paso().libreta).join(", ") || "ninguno"}
        />
      </div>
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

const REALES = distanciasReales(MAPA, ORIGEN).d;
const ALCANZABLES = MAPA.vertices.filter((v) => REALES[v] !== null);
const LO_JUSTO = MAPA.aristas.length;

function Mano() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => [
      {
        texto:
          "Ahora eliges tú el orden: toca una arista para relajarla. Trata de dejar cada d en su valor real con el menor número de toques.",
      },
    ],
  );
  const [lib, setLib] = createSignal<Libreta>(libretaInicial(MAPA, ORIGEN));
  const [ultima, setUltima] = createSignal<{
    a: Arista;
    efecto: Efecto;
    du: number | null;
    texto: string;
  }>();
  const correctos = () =>
    ALCANZABLES.filter((v) => lib().d[v] === REALES[v]).length;
  const listo = () => correctos() === ALCANZABLES.length;
  const vistas = createMemo<VistaRegla[]>(() => {
    const u = ultima();
    return [
      {
        arriba: fichasDe(lib(), u?.efecto === "mejora" ? u.a.b : undefined),
        abajo: [],
        frente: null,
        saltos: saltoDe(u?.a, u?.du, u?.efecto),
      },
    ];
  });
  const tocar = (a: Arista) => {
    const du = lib().d[a.a] ?? null;
    const relajo = relajarArista(lib(), a);
    setLib(relajo.libreta);
    setUltima({ a, efecto: relajo.efecto, du, texto: textoDe(a, relajo) });
  };
  const reiniciar = () => {
    setLib(libretaInicial(MAPA, ORIGEN));
    setUltima(undefined);
  };
  const arista = (a: Arista): EstadoArista =>
    a === ultima()?.a
      ? {
          tono: ultima()?.efecto === "mejora" ? "foco" : "normal",
          resaltada: true,
        }
      : {};
  const lineas = () =>
    CODIGO_RELAJAR.map((l) => ({
      texto: l.texto,
      activa: l.en?.includes(ultima()?.efecto as Efecto) ?? false,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Toques"
          valor={String(lib().relajadas)}
          activa={listo()}
        />
        <Dato
          nombre="d correctos"
          valor={`${correctos()} de ${ALCANZABLES.length}`}
        />
        <Dato nombre="Mejoras" valor={String(lib().mejoras)} />
      </div>
      <DibujoGrafo
        grafo={() => MAPA}
        alto={altoDe(MAPA)}
        colocacion={colocacionDe(MAPA)}
        descripcion={() =>
          `Mapa con ${correctos()} de ${ALCANZABLES.length} distancias correctas.`
        }
        vertice={(id) => vertices(lib(), ultima()?.a.a, ultima()?.a.b)(id)}
        arista={arista}
        alElegirArista={tocar}
      />
      <Regla
        vistas={vistas}
        i={() => 0}
        rango={() => RANGO}
        tituloArriba="La regla: cada vértice en su d"
        descripcion={() =>
          `Regla de distancias. ${fichasDe(lib(), undefined)
            .map((f) => `${f.texto} en ${num(f.d)}`)
            .join(", ")}.`
        }
      />
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class={BOTON}
          disabled={!lib().relajadas}
          onClick={reiniciar}
        >
          Empezar de nuevo
        </button>
        <p role="status" class={NOTA}>
          {listo()
            ? `Todos correctos, con ${lib().relajadas} toques. Con el orden justo bastan ${LO_JUSTO}, uno por arista.`
            : "El 5 no cuenta: ninguna calle lleva a él."}
        </p>
      </div>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={r.paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={ultima()}>
          {(u) => <p class="m-0 type-body">{u().texto}</p>}
        </Show>
      </Lateral>
    </div>
  );
}

export default function EscenaCalles(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Mano />}>
      <Match when={c === "rutas"}>
        <Rutas />
      </Match>
      <Match when={c === "relajar"}>
        <Relajar />
      </Match>
    </Switch>
  );
}
