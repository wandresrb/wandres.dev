/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal, flush } from "solid-js";
import { ArbolB } from "@lib/study/escenas/b-tree";
import { fotoDe, lineas, type PasoB } from "@lib/study/escenas/b-tree-foto";
import { BUSCAR, pasosBusqueda } from "@lib/study/escenas/b-tree-guiones";
import {
  INSERTAR,
  pasosBorrar,
  pasosInsertar,
} from "@lib/study/escenas/b-tree-guiones-crecer";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { ContadorDisco, usarAngosto } from "./btree-disco";
import { TableroB } from "./btree-tablero";

const RETOS = [
  { id: "altura", texto: "Haz crecer el árbol hasta altura 3." },
  {
    id: "fallo",
    texto: "Busca una clave que no esté y paga 3 lecturas para saberlo.",
  },
  { id: "fundir", texto: "Borra una clave que obligue a fundir dos bloques." },
  {
    id: "romper",
    texto:
      "Con el error activado, consigue que leer un solo nodo cueste 3 bloques.",
  },
] as const;

const CAPACIDADES = [3, 4, 5] as const;
const MAXIMO = 18;

const CAMPO =
  "min-h-11 w-24 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

const armar = (max: number, error: boolean) => {
  const a = new ArbolB(max);
  for (const c of [10, 20, 30, 40, 50, 60]) a.insertar(c);
  a.ponerCero();
  a.sinPartir = error;
  return a;
};

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [capacidad, setCapacidad] = createSignal<number>(3);
  const [error, setError] = createSignal(false);
  const [texto, setTexto] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let arbol = armar(capacidad(), error());
  const apertura = (): PasoB => ({
    texto:
      "El árbol es tuyo. Escribe una clave de 1 a 99 y elige qué hacer con ella.",
    foto: fotoDe(arbol.foto()),
    lecturas: 0,
    codigo: lineas(INSERTAR),
  });
  const r = usarRecorrido<PasoB>({
    raiz: () => raiz,
    inicial: () => [apertura()],
    libre: true,
    tiempo: 900,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (id: string) =>
    setLogrados((prev) => new Set([...prev, id]));
  const foto = () => r.paso().foto ?? apertura().foto!;

  const reiniciar = () => {
    arbol = armar(capacidad(), error());
    setAviso("");
    r.poner([apertura()]);
  };
  const clave = () => {
    const v = Number(texto());
    if (texto().trim() === "" || !Number.isInteger(v) || v < 1 || v > 99) {
      setAviso("Escribe un entero de 1 a 99.");
      return undefined;
    }
    setAviso("");
    return v;
  };
  const fijarse = (pasos: PasoB[]) => {
    if (pasos.length) r.agregar(pasos);
    if (arbol.altura >= 3) lograr("altura");
    const mayor = Math.max(
      ...[...arbol.nodos.values()].map((n) => n.claves.length),
    );
    if (error() && mayor > arbol.max * 2) lograr("romper");
  };
  const insertar = () => {
    const v = clave();
    if (v === undefined) return;
    if (arbol.enOrden().length >= MAXIMO)
      return void setAviso(
        `El tablero admite ${MAXIMO} claves. Borra alguna o reinicia.`,
      );
    arbol.ponerCero();
    const pasos = pasosInsertar(arbol, v, { leer: true });
    if (!pasos.length)
      return void setAviso(`El ${v} ya está en el árbol: no entra dos veces.`);
    fijarse(pasos);
    setTexto("");
  };
  const buscar = () => {
    const v = clave();
    if (v === undefined) return;
    arbol.ponerCero();
    const pasos = pasosBusqueda(arbol, v, false);
    const hallada = arbol.enOrden().includes(v);
    if (!hallada && arbol.lecturas >= 3) lograr("fallo");
    fijarse(pasos);
  };
  const borrar = () => {
    const v = clave();
    if (v === undefined) return;
    if (error())
      return void setAviso("Con el error activado solo se inserta y se busca.");
    arbol.ponerCero();
    const antes = arbol.nodos.size;
    const pasos = pasosBorrar(arbol, v);
    if (!pasos.length) return void setAviso(`El ${v} no está en el árbol.`);
    if (arbol.nodos.size < antes) lograr("fundir");
    fijarse(pasos);
    setTexto("");
  };
  const fallos = () => arbol.comprobar();

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <ContadorDisco
        valor={r.paso().lecturas ?? 0}
        nota="de la última operación"
      />
      <Datos datos={r.paso().datos ?? []} />
      <TableroB foto={foto} angosto={angosto} />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            insertar();
          }}
        >
          <label class="flex flex-col gap-1 type-caption">
            Clave
            <input
              class={CAMPO}
              inputmode="numeric"
              maxlength={2}
              autocomplete="off"
              value={texto()}
              onInput={(e) => setTexto(e.currentTarget.value)}
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Insertar
          </button>
          <button type="button" class={BOTON} onClick={buscar}>
            Buscar
          </button>
          <button type="button" class={BOTON} onClick={borrar}>
            Borrar
          </button>
        </form>
        <fieldset class="m-0 flex flex-col gap-0.5 border-0 p-0">
          <legend class="type-caption text-muted-foreground">
            Claves por bloque
          </legend>
          <div class="flex flex-wrap gap-x-5">
            <For each={CAPACIDADES}>
              {(c) => (
                <label class="flex min-h-11 items-center gap-2 type-body-sm">
                  <input
                    type="radio"
                    name="capacidad-btree"
                    checked={capacidad() === c}
                    onChange={() => {
                      setCapacidad(c);
                      flush();
                      reiniciar();
                    }}
                  />
                  {c}
                </label>
              )}
            </For>
          </div>
        </fieldset>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={error()}
            onChange={(e) => {
              setError(e.currentTarget.checked);
              flush();
              reiniciar();
            }}
          />
          Error: meter la clave aunque el nodo esté lleno
        </label>
        <Show when={error() && r.paso().foto && fallos().length}>
          <p class="m-0 type-caption text-destructive">
            Un nodo ya no cabe en su página: leerlo cuesta varios bloques.
          </p>
        </Show>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() => r.paso().codigo ?? lineas(BUSCAR)}
      >
        <Decir recorrido={r} reiniciar={reiniciar} />
        <Retos retos={RETOS} logrados={logrados()} />
      </Lateral>
    </div>
  );
}
