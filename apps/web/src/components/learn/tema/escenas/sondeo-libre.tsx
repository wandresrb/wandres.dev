/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { PasoTabla } from "@lib/study/escenas/sondeo";
import { racimos } from "@lib/study/escenas/sondeo";
import {
  lineasDe,
  nuevaTabla,
  type PasoSondeo,
} from "@lib/study/escenas/sondeo-guiones";
import { leerClave } from "@lib/study/escenas/tabla-hash";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Anillo, BarraCarga, usarAngosto } from "./sondeo-anillo";

const RETOS = [
  { id: "largo", texto: "Consigue una clave que necesite 3 sondeos o más." },
  { id: "racimo", texto: "Forma un racimo de 4 cubetas." },
  { id: "vuelta", texto: "Haz que un sondeo pase de la última cubeta a la 0." },
  {
    id: "lapida",
    texto: "Encuentra una clave pasando por encima de una lápida.",
  },
  { id: "perder", texto: "Activa el vaciado al borrar y pierde una clave." },
  {
    id: "todo",
    texto:
      "Deja de contar las lápidas y haz que una búsqueda recorra toda la tabla.",
  },
  { id: "limpia", texto: "Limpia al menos 2 lápidas con un rehash." },
] as const;

const CAMPO =
  "min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 text-foreground focus-ring";

const TAMANOS = [7, 11, 13];

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [m, setM] = createSignal(7);
  const [vaciar, setVaciar] = createSignal(false);
  const [sinContar, setSinContar] = createSignal(false);
  const crear = () =>
    nuevaTabla(m(), {
      vaciarAlBorrar: vaciar(),
      noContarLapidas: sinContar(),
    });
  let tabla = crear();
  const apertura = () => [
    tabla.inicio(
      "La tabla es tuya. Escribe un número o una palabra, y prueba poner, buscar y borrar.",
    ),
  ];
  const r = usarRecorrido<PasoSondeo>({
    raiz: () => raiz,
    inicial: apertura,
    libre: true,
    tiempo: 800,
  });
  const angosto = usarAngosto(() => raiz);
  const [entrada, setEntrada] = createSignal("");
  const [error, setError] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const lograr = (...ids: string[]) =>
    setLogrados(new Set([...logrados(), ...ids]));

  const revisar = (nuevos: PasoTabla[], lapidasAntes: number) => {
    const fin = nuevos.at(-1);
    if (!fin) return;
    const ruta = fin.ruta ?? [];
    const hechos: string[] = [];
    if (ruta.length >= 3) hechos.push("largo");
    if (racimos(fin.foto).some((t) => t.largo >= 4)) hechos.push("racimo");
    if (ruta.some((c, k) => k > 0 && c === 0 && ruta[k - 1] === fin.foto.m - 1))
      hechos.push("vuelta");
    if (
      fin.fase === "encuentra" &&
      nuevos.some((p) => p.fase === "salta-lapida")
    )
      hechos.push("lapida");
    if (nuevos.some((p) => p.perdida)) hechos.push("perder");
    if (fin.fase === "sin-vacias") hechos.push("todo");
    if (fin.fase === "crece" && lapidasAntes >= 2) hechos.push("limpia");
    lograr(...hechos);
  };

  const operar = (op: "poner" | "buscar" | "borrar") => {
    const clave = leerClave(entrada());
    if (clave === undefined) {
      setError(
        "Escribe un entero o una palabra de hasta 8 letras, sin tildes.",
      );
      return;
    }
    setError("");
    const nuevos = tabla.ejecutar(op, clave);
    r.agregar(nuevos);
    revisar(nuevos, 0);
    if (op === "poner" || op === "borrar") setEntrada("");
  };
  const rehash = () => {
    const antes = tabla.lapidas;
    const nuevos = tabla.ejecutarRehash();
    r.agregar(nuevos);
    revisar(nuevos, antes);
  };
  const reiniciar = () => {
    tabla = crear();
    r.poner(apertura());
  };

  const datos = () => {
    const p = r.paso();
    return [
      {
        nombre: `mod ${p.foto?.m ?? m()}`,
        valor: p.hogar === undefined ? "·" : String(p.hogar),
        activa: p.fase === "hash",
      },
      {
        nombre: "intento k",
        valor: p.intento === undefined ? "·" : String(p.intento),
      },
      {
        nombre: "cubeta",
        valor: p.cursor === undefined ? "·" : String(p.cursor),
        activa: p.cursor !== undefined,
      },
    ];
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={datos()} />
      <Anillo paso={r.paso} angosto={angosto} />
      <BarraCarga foto={() => r.paso().foto!} />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            operar("poner");
          }}
        >
          <label class="flex min-w-32 flex-1 flex-col gap-1 type-caption">
            Clave
            <input
              class={`${CAMPO} font-mono`}
              value={entrada()}
              onInput={(e) => setEntrada(e.currentTarget.value)}
              maxlength={9}
              autocomplete="off"
              placeholder="23 o gato"
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Insertar
          </button>
          <button type="button" class={BOTON} onClick={() => operar("buscar")}>
            Buscar
          </button>
          <button type="button" class={BOTON} onClick={() => operar("borrar")}>
            Borrar
          </button>
          <button type="button" class={BOTON} onClick={rehash}>
            Rehash
          </button>
        </form>
        <Show when={error()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {error()}
          </p>
        </Show>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 type-caption">
          <label class="flex items-center gap-2">
            Cubetas
            <select
              class={CAMPO}
              onChange={(e) => {
                setM(Number(e.currentTarget.value));
                reiniciar();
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
          <label class="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={vaciar()}
              onChange={(e) => {
                setVaciar(e.currentTarget.checked);
                reiniciar();
              }}
            />
            Vaciar al borrar (el error)
          </label>
          <label class="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={sinContar()}
              onChange={(e) => {
                setSinContar(e.currentTarget.checked);
                reiniciar();
              }}
            />
            No contar lápidas (el error)
          </label>
        </div>
      </div>
      <Lateral ancla={() => raiz} codigo={() => lineasDe(r.paso(), false)}>
        <Decir recorrido={r} reiniciar={reiniciar} />
        <Retos retos={RETOS} logrados={logrados()} />
      </Lateral>
    </div>
  );
}
