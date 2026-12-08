/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  Red,
  luzDeArista,
  luzDeVertice,
  memoriaCsr,
  memoriaLista,
  memoriaMatriz,
  type Foto,
  type Luz,
} from "@lib/study/escenas/grafos";
import {
  marcar,
  type PasoGrafo,
  type Vista,
} from "@lib/study/escenas/grafos-guiones";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Dibujo } from "./grafo-dibujo";
import { Vistas } from "./grafo-vistas";
import { usarAngosto } from "./sondeo-anillo";

const V = 5;
const VISTAS: readonly Vista[] = ["lista", "matriz", "csr"];
const INICIALES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
] as const;

const RETOS = [
  { id: "grado", texto: "Consigue un vértice de grado 3 o más." },
  {
    id: "aislado",
    texto: "Deja un vértice sin aristas: mira cómo inicio repite un valor.",
  },
  { id: "simetria", texto: "En dirigido, rompe la simetría de la matriz." },
  {
    id: "empate",
    texto: "Llena el grafo hasta que la lista ocupe lo mismo que la matriz.",
  },
  {
    id: "mentira",
    texto: "Activa el error y haz que un vértice liste un vecino que no tiene.",
  },
] as const;

const CODIGO = [
  "función añadir(u, v):",
  "    agregar v a g[u]",
  "    m[u][v] ← 1",
  "    insertar v en destinos",
  "    sumar 1 a cada inicio posterior",
];

const CAMPO =
  "min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-2 text-foreground focus-ring";

function mienten(f: Foto) {
  return f.lista.flatMap((l, u) => {
    const dice = f.destinos.slice(f.inicio[u], f.inicio[u + 1]);
    return dice.some((d) => !l.includes(d)) ? [u] : [];
  });
}

export function GrafoLibre() {
  let raiz: HTMLDivElement | undefined;
  const [dirigido, setDirigido] = createSignal(false);
  const [conError, setConError] = createSignal(false);
  const [u, setU] = createSignal(0);
  const [v, setV] = createSignal(3);
  const [toque, setToque] = createSignal<Luz>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const crear = (par = INICIALES as readonly (readonly [number, number])[]) => {
    const red = new Red(V, dirigido());
    for (const [a, b] of par) red.agregar(a, b);
    red.opciones.sinInicio = conError();
    return red;
  };
  let red = crear();
  const paso = (
    texto: string,
    activas: number[] = [],
    luz?: Luz,
  ): PasoGrafo => ({
    foto: red.foto(),
    vistas: VISTAS,
    luz,
    texto,
    codigo: marcar(CODIGO, ...activas),
  });
  const r = usarRecorrido<PasoGrafo>({
    raiz: () => raiz,
    inicial: () => [
      paso(
        "El grafo es tuyo. Elige dos vértices y añade o quita aristas; toca el dibujo para ver dónde vive cada una.",
      ),
    ],
    libre: true,
    tiempo: 800,
  });
  const angosto = usarAngosto(() => raiz);
  const foto = () => r.paso().foto!;

  const revisar = () => {
    const f = red.foto();
    const hechos: string[] = [];
    if (f.lista.some((l) => l.length >= 3)) hechos.push("grado");
    const tocados = f.aristas.flatMap((e) => [e.u, e.v]);
    if (tocados.length && new Set(tocados).size < f.V) hechos.push("aislado");
    if (
      f.dirigido &&
      f.matriz.some((l, a) => l.some((c, b) => c !== f.matriz[b]![a]))
    )
      hechos.push("simetria");
    if (memoriaLista(f) === memoriaMatriz(f)) hechos.push("empate");
    if (mienten(f).length) hechos.push("mentira");
    setLogrados(new Set([...logrados(), ...hechos]));
  };
  const operar = (quitar: boolean) => {
    setToque(undefined);
    const [a, b] = [u(), v()];
    if (a === b)
      return r.agregar([
        paso(
          "Elige dos vértices distintos: este grafo no tiene aristas de un vértice a sí mismo.",
        ),
      ]);
    if (quitar) {
      if (!red.quitar(a, b))
        return r.agregar([paso(`No hay arista entre ${a} y ${b}.`)]);
      revisar();
      return r.agregar([
        paso(
          `Quitaste ${a} ${dirigido() ? "→" : "—"} ${b}. ${conError() ? "CSR se reconstruyó desde las listas: vuelve a estar bien." : "Las tres vistas cambiaron a la vez."}`,
        ),
      ]);
    }
    const hecho = red.agregar(a, b);
    if (!hecho) return r.agregar([paso(`Esa arista ya existe.`)]);
    revisar();
    const nota = conError()
      ? `inicio no cambió: ${hecho.movidos} destinos movidos, y CSR ya no dice la verdad.`
      : `En CSR se movieron ${hecho.movidos} destinos y cambiaron ${hecho.cambiados} inicios.`;
    r.agregar([
      paso(
        `Añadiste ${a} ${dirigido() ? "→" : "—"} ${b}. ${nota}`,
        conError() ? [1, 2, 3] : [1, 2, 3, 4],
        luzDeArista(red.foto(), a, b),
      ),
    ]);
  };
  const reiniciar = (par?: readonly (readonly [number, number])[]) => {
    setToque(undefined);
    red = crear(par);
    r.poner([paso("Grafo nuevo. Sigue probando.")]);
  };
  const conservar = () => red.aristas.map((e) => [e.u, e.v] as const);
  const cambiarDirigido = (si: boolean) => {
    const par = conservar();
    setDirigido(si);
    reiniciar(par);
    revisar();
  };
  const cambiarError = (si: boolean) => {
    setConError(si);
    reiniciar(conservar());
  };
  const luz = () => toque() ?? r.paso().luz;
  const datos = () => {
    const f = foto();
    const malos = mienten(f);
    return [
      { nombre: "lista ocupa", valor: String(memoriaLista(f)) },
      { nombre: "matriz ocupa", valor: String(memoriaMatriz(f)) },
      {
        nombre: malos.length ? "CSR miente" : "CSR ocupa",
        valor: malos.length ? `en ${malos[0]}` : String(memoriaCsr(f)),
        activa: malos.length > 0,
      },
    ];
  };
  const vertices = [...Array(V).keys()];
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={datos()} />
      <div
        class={
          angosto()
            ? "flex flex-col gap-3"
            : "grid grid-cols-2 items-start gap-4"
        }
      >
        <Dibujo
          foto={foto()}
          luz={luz()}
          tocarVertice={(a) => {
            setU(a);
            setToque(luzDeVertice(foto(), a));
          }}
          tocarArista={(a, b) => {
            setU(a);
            setV(b);
            setToque(luzDeArista(foto(), a, b));
          }}
        />
        <Vistas
          foto={foto()}
          vistas={VISTAS}
          luz={luz()}
          angosto={angosto()}
          tablero={!angosto()}
        />
      </div>
      <form
        class="flex flex-wrap items-end gap-2 border-t border-border pt-3"
        onSubmit={(e) => {
          e.preventDefault();
          operar(false);
        }}
      >
        <label class="flex flex-col gap-1 type-caption">
          De
          <select
            class={CAMPO}
            value={u()}
            onChange={(e) => setU(Number(e.currentTarget.value))}
          >
            <For each={vertices}>
              {(x) => (
                <option value={x} selected={x === u()}>
                  {x}
                </option>
              )}
            </For>
          </select>
        </label>
        <label class="flex flex-col gap-1 type-caption">
          A
          <select
            class={CAMPO}
            value={v()}
            onChange={(e) => setV(Number(e.currentTarget.value))}
          >
            <For each={vertices}>
              {(x) => (
                <option value={x} selected={x === v()}>
                  {x}
                </option>
              )}
            </For>
          </select>
        </label>
        <button type="submit" class={PRINCIPAL}>
          Añadir
        </button>
        <button type="button" class={BOTON} onClick={() => operar(true)}>
          Quitar
        </button>
      </form>
      <div class="flex flex-wrap items-center gap-x-4 type-body-sm">
        <label class="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={dirigido()}
            onChange={(e) => cambiarDirigido(e.currentTarget.checked)}
          />
          Dirigido
        </label>
        <label class="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={conError()}
            onChange={(e) => cambiarError(e.currentTarget.checked)}
          />
          Olvidar actualizar inicio (el error)
        </label>
      </div>
      <Retos retos={RETOS} logrados={logrados()} />
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} reiniciar={() => reiniciar()} />
      </Lateral>
    </div>
  );
}
