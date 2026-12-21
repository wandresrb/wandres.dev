/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal, flush } from "solid-js";
import { leerPalabra } from "@lib/study/escenas/filtros-de-bloom";
import type { PasoBloom } from "@lib/study/escenas/filtros-de-bloom-foto";
import {
  INICIALES,
  K_MAXIMO,
  TAMANOS,
  anadirLibre,
  aperturaLibre,
  apagarLibre,
  consultarLibre,
  filtroLibre,
} from "@lib/study/escenas/filtros-de-bloom-libre";
import { Disparos, Tira, describir } from "./bloom-tira";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { usarAngosto } from "./segmento-tablero";

const RETOS = [
  { id: "comparte", texto: "Añade una palabra que comparta un bit con otra." },
  { id: "no", texto: "Encuentra una palabra que reciba «seguro que no»." },
  {
    id: "falso",
    texto:
      "Provoca un falso positivo: una palabra que nunca añadiste dice quizá.",
  },
  { id: "lleno", texto: "Deja más de la mitad de los bits a 1." },
  {
    id: "negativo",
    texto: "Activa el error, apaga una palabra y crea un falso negativo.",
  },
] as const;

const CAMPO =
  "min-h-11 min-w-0 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [m, setM] = createSignal<number>(17);
  const [k, setK] = createSignal(3);
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [conError, setConError] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let filtro = filtroLibre(m(), k());
  const r = usarRecorrido<PasoBloom>({
    raiz: () => raiz,
    inicial: () => [
      aperturaLibre(
        filtro,
        "El filtro es tuyo. Escribe una palabra y elige qué hacer.",
      ),
    ],
    libre: true,
    tiempo: 900,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (id: string) =>
    setLogrados((prev) => new Set([...prev, id]));
  const foto = () => r.paso().foto ?? aperturaLibre(filtro, "").foto!;
  const leer = () => {
    const p = leerPalabra(entrada());
    if (!p) {
      setAviso("Escribe una palabra de hasta 10 letras, sin tildes.");
      return undefined;
    }
    setAviso("");
    setEntrada("");
    return p;
  };
  const anadir = () => {
    const p = leer();
    if (!p) return;
    const h = anadirLibre(filtro, p);
    if (h.compartidos) lograr("comparte");
    if (filtro.f.unos() * 2 > filtro.f.m) lograr("lleno");
    r.agregar(h.pasos);
  };
  const preguntar = () => {
    const p = leer();
    if (!p) return;
    const h = consultarLibre(filtro, p);
    if (!h.quiza && !h.entro) lograr("no");
    if (h.quiza && !h.entro) lograr("falso");
    if (h.negativo) lograr("negativo");
    r.agregar(h.pasos);
  };
  const apagar = () => {
    const p = leer();
    if (p) r.agregar(apagarLibre(filtro, p));
  };
  const rehacer = () => {
    const palabras = filtro.dentro.length ? [...filtro.dentro] : INICIALES;
    filtro = filtroLibre(m(), k(), palabras);
    r.poner([
      aperturaLibre(
        filtro,
        `Nuevo filtro: ${m()} bits, k = ${k()}, con las mismas palabras.`,
      ),
    ]);
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Disparos foto={foto} espera={() => false} />
      <Tira
        foto={foto}
        angosto={angosto}
        espera={() => false}
        tocable={() => false}
        tocar={() => undefined}
        etiqueta={() => describir(foto())}
      />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            anadir();
          }}
        >
          <label class="flex min-w-32 flex-1 flex-col gap-1 type-caption">
            Palabra
            <input
              class={CAMPO}
              value={entrada()}
              onInput={(e) => setEntrada(e.currentTarget.value)}
              maxlength={10}
              autocomplete="off"
              placeholder="gato"
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Añadir
          </button>
          <button type="button" class={BOTON} onClick={preguntar}>
            Preguntar
          </button>
          <Show when={conError()}>
            <button type="button" class={BOTON} onClick={apagar}>
              Apagar sus bits
            </button>
          </Show>
        </form>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 type-caption">
          <label class="flex items-center gap-2">
            Bits
            <select
              class={CAMPO}
              onChange={(e) => {
                setM(Number(e.currentTarget.value));
                flush();
                rehacer();
              }}
            >
              <For each={TAMANOS}>
                {(v) => (
                  <option value={v} selected={v === m()}>
                    {v}
                  </option>
                )}
              </For>
            </select>
          </label>
          <label class="flex items-center gap-2">
            Funciones, k = <span class="font-mono">{k()}</span>
            <input
              type="range"
              min="1"
              max={K_MAXIMO}
              value={k()}
              onChange={(e) => {
                setK(Number(e.currentTarget.value));
                flush();
                rehacer();
              }}
            />
          </label>
          <label class="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={conError()}
              onChange={(e) => setConError(e.currentTarget.checked)}
            />
            Apagar bits al borrar (el error)
          </label>
        </div>
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
