/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { PasoSkip } from "@lib/study/escenas/skiplist-foto";
import {
  INICIALES,
  MAX_CLAVES,
  MONEDAS,
  aperturaLibre,
  borrarLibre,
  buscarLibre,
  insertarLibre,
  listaLibre,
  type Moneda,
} from "@lib/study/escenas/skiplist-libre";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { usarAngosto } from "./segmento-tablero";
import { Monedas, describir } from "./skiplist-piezas";
import { Vias } from "./skiplist-vias";

const RETOS = [
  { id: "alta", texto: "Consigue una torre de altura 3 o más." },
  {
    id: "corto",
    texto: "Con 8 claves o más, encuentra una en 2 saltos o menos.",
  },
  {
    id: "cruz",
    texto:
      "Con la moneda siempre en cruz, busca la última clave y cuenta los saltos.",
  },
  {
    id: "borrar",
    texto: "Borra la torre más alta y encuentra otra clave después.",
  },
  {
    id: "negar",
    texto: "Activa el error y logra que niegue una clave que sí está.",
  },
] as const;

const CAMPO =
  "min-h-11 min-w-0 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [moneda, setMoneda] = createSignal<Moneda>("media");
  const [semilla, setSemilla] = createSignal(3);
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [sinBajar, setSinBajar] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let borroAlta = false;
  let lista = listaLibre(INICIALES, moneda(), semilla());
  const r = usarRecorrido<PasoSkip>({
    raiz: () => raiz,
    inicial: () => [
      aperturaLibre(
        lista,
        "La lista es tuya. Escribe un número y elige qué hacer.",
      ),
    ],
    libre: true,
    tiempo: 900,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  const foto = () => r.paso().foto ?? aperturaLibre(lista, "").foto!;
  const leer = () => {
    const v = Number(entrada());
    if (entrada().trim() === "" || !Number.isInteger(v) || v < 0 || v > 999) {
      setAviso("Escribe un entero de 0 a 999.");
      return undefined;
    }
    setAviso("");
    return v;
  };
  const rehacer = (texto: string) => {
    lista = listaLibre(lista.claves(), moneda(), semilla());
    r.poner([aperturaLibre(lista, texto)]);
  };

  const insertar = () => {
    const x = leer();
    if (x === undefined) return;
    if (lista.n >= MAX_CLAVES)
      return void setAviso(`Caben ${MAX_CLAVES} claves: borra alguna antes.`);
    const { altura, pasos } = insertarLibre(lista, x);
    r.agregar(pasos);
    setEntrada("");
    if (altura >= 3) lograr("alta");
  };
  const buscar = () => {
    const x = leer();
    if (x === undefined) return;
    const { pasos, busqueda } = buscarLibre(lista, x, sinBajar());
    r.agregar(pasos);
    if (lista.n >= 8 && busqueda.encontrada && busqueda.saltos <= 2)
      lograr("corto");
    if (moneda() === "cruz" && x === lista.claves().at(-1)) lograr("cruz");
    if (borroAlta && busqueda.encontrada) lograr("borrar");
    if (sinBajar() && !busqueda.encontrada && lista.claves().includes(x))
      lograr("negar");
  };
  const borrar = () => {
    const x = leer();
    if (x === undefined) return;
    const mayor = Math.max(0, ...lista.torres().map((t) => t.altura));
    const { pasos, altura, estaba } = borrarLibre(lista, x);
    r.agregar(pasos);
    setEntrada("");
    if (estaba && altura === mayor && mayor > 0) borroAlta = true;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Show when={r.paso().tiros}>{(t) => <Monedas tiros={t()} />}</Show>
      <Vias
        foto={foto}
        angosto={angosto}
        etiqueta={() => describir(foto())}
        espera={() => false}
        tocar={(c) => setEntrada(String(c))}
      />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            insertar();
          }}
        >
          <label class="flex w-24 flex-col gap-1 type-caption">
            Clave
            <input
              class={CAMPO}
              value={entrada()}
              inputmode="numeric"
              autocomplete="off"
              maxlength={3}
              placeholder="25"
              onInput={(e) => setEntrada(e.currentTarget.value)}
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
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
        <div class="flex flex-wrap items-end gap-3 type-caption">
          <label class="flex flex-col gap-1">
            Moneda: probabilidad de cara
            <select
              class={CAMPO}
              value={moneda()}
              onChange={(e) => {
                setMoneda(e.currentTarget.value as Moneda);
                rehacer("Las mismas claves, tiradas con otra moneda.");
              }}
            >
              <For each={Object.keys(MONEDAS) as Moneda[]}>
                {(m) => <option value={m}>{MONEDAS[m].rotulo}</option>}
              </For>
            </select>
          </label>
          <button
            type="button"
            class={BOTON}
            onClick={() => {
              setSemilla(semilla() + 1);
              rehacer(`Semilla ${semilla()}: mismas claves, otras torres.`);
            }}
          >
            Otra semilla
          </button>
        </div>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={sinBajar()}
            onChange={(e) => setSinBajar(e.currentTarget.checked)}
          />
          Buscar sin bajar de nivel (el error)
        </label>
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir
          recorrido={r}
          reiniciar={() => {
            lista = listaLibre(INICIALES, moneda(), semilla());
            r.poner([aperturaLibre(lista, "Lista nueva. Es tuya.")]);
          }}
        />
      </Lateral>
    </div>
  );
}
