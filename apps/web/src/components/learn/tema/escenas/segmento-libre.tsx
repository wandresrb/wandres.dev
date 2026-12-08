/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  ArbolSegmentos,
  OPERACIONES,
  VENTAS,
  type NombreOperacion,
} from "@lib/study/escenas/segment-trees";
import type { PasoSegmento } from "@lib/study/escenas/segment-trees-foto";
import {
  aperturaLibre,
  cambioLibre,
  consultaLibre,
} from "@lib/study/escenas/segment-trees-libre";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { ElegirRango, SelectorOperacion, describir } from "./segmento-piezas";
import { Tablero, usarAngosto } from "./segmento-tablero";

const RETOS = [
  {
    id: "ancho",
    texto: "Cubre con un solo nodo un rango de 2 casillas o más.",
  },
  { id: "cuatro", texto: "Encuentra un rango que pida 4 nodos." },
  {
    id: "raiz",
    texto: "Con el mínimo, cambia un valor sin que cambie la raíz.",
  },
  {
    id: "falso",
    texto: "Con la mediana, encuentra un rango donde el árbol falle.",
  },
] as const;

const CAMPO =
  "min-h-11 min-w-0 rounded-xl border border-(--glass-border) bg-(--glass) px-3 text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [op, setOp] = createSignal<NombreOperacion>("suma");
  const [valores, setValores] = createSignal<readonly number[]>([...VENTAS]);
  const [a, setA] = createSignal(1);
  const [b, setB] = createSignal(6);
  const [pos, setPos] = createSignal(2);
  const [valor, setValor] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let arbol = new ArbolSegmentos(valores(), op());
  const r = usarRecorrido<PasoSegmento>({
    raiz: () => raiz,
    inicial: () => [aperturaLibre(arbol)],
    libre: true,
    tiempo: 900,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  const foto = () => r.paso().foto ?? aperturaLibre(arbol).foto!;

  const consultar = (x: number, y: number) => {
    setA(x);
    setB(y);
    setAviso("");
    const c = arbol.consultar(x, y);
    r.agregar(consultaLibre(arbol, x, y));
    if (c.usados.length === 1 && y - x >= 2) lograr("ancho");
    if (c.usados.length >= 4) lograr("cuatro");
    if (
      op() === "mediana" &&
      c.total !== arbol.op.deVerdad(arbol.valores.slice(x, y))
    )
      lograr("falso");
  };
  const reconstruir = () => {
    arbol = new ArbolSegmentos(valores(), op());
    r.poner([aperturaLibre(arbol)]);
  };
  const cambiar = () => {
    const v = Number(valor());
    if (valor().trim() === "" || !Number.isInteger(v) || Math.abs(v) > 99)
      return void setAviso("Escribe un entero de −99 a 99.");
    setAviso("");
    const antes = arbol.t[1];
    const eraOtro = arbol.valores[pos()] !== v;
    r.agregar(cambioLibre(arbol, pos(), v));
    setValores(arbol.valores);
    setValor("");
    if (op() === "minimo" && eraOtro && arbol.t[1] === antes) lograr("raiz");
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Tablero
        foto={foto}
        angosto={angosto}
        etiqueta={() => describir(foto())}
        arrastrar={consultar}
      />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <SelectorOperacion
          valor={op()}
          nombre="op-libre"
          opciones={Object.keys(OPERACIONES) as NombreOperacion[]}
          cambiar={(o) => {
            setOp(o);
            reconstruir();
          }}
        />
        <ElegirRango
          n={8}
          a={a()}
          b={b()}
          cambiar={(x, y) => {
            setA(x);
            setB(y);
          }}
        />
        <button
          type="button"
          class={`${PRINCIPAL} self-start`}
          onClick={() => consultar(a(), b())}
        >
          Consultar
        </button>
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            cambiar();
          }}
        >
          <label class="flex flex-col gap-1 type-caption">
            Posición
            <select
              class={CAMPO}
              onChange={(e) => setPos(Number(e.currentTarget.value))}
            >
              <For each={valores()}>
                {(_, k) => (
                  <option value={k()} selected={k() === pos()}>
                    {k()}
                  </option>
                )}
              </For>
            </select>
          </label>
          <label class="flex min-w-24 flex-1 flex-col gap-1 type-caption">
            Valor nuevo
            <input
              class={`${CAMPO} font-mono`}
              inputmode="numeric"
              value={valor()}
              onInput={(e) => setValor(e.currentTarget.value)}
              maxlength={3}
              autocomplete="off"
            />
          </label>
          <button type="submit" class={BOTON}>
            Cambiar
          </button>
        </form>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir
          recorrido={r}
          reiniciar={() => {
            setValores([...VENTAS]);
            reconstruir();
          }}
        />
        <Retos retos={RETOS} logrados={logrados()} />
      </Lateral>
    </div>
  );
}
