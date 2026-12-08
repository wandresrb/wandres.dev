/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { PasoLru } from "@lib/study/escenas/cache-lru";
import { leer, poner } from "@lib/study/escenas/cache-lru";
import {
  ERRORES,
  lineasDe,
  nuevaCache,
  type ErrorLru,
  type PasoClase,
} from "@lib/study/escenas/cache-lru-guiones";
import { leerClave } from "@lib/study/escenas/tabla-hash";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Escenario, usarAngostoLru } from "./lru-escenario";
import { Chequeos } from "./lru-piezas";

const RETOS = [
  { id: "acierto", texto: "Consigue un acierto." },
  { id: "expulsa", texto: "Llena la caché y haz que expulse una clave." },
  {
    id: "salva",
    texto: "Lee la clave más vieja justo antes de un poner y sálvala.",
  },
  { id: "fallo", texto: "Lee una clave que ya fue expulsada." },
  {
    id: "muerto",
    texto: "Olvida borrar de la tabla y lee un valor expulsado.",
  },
  { id: "pierde", texto: "No muevas al leer, y pierde la clave que leíste." },
] as const;

const CAMPO =
  "min-h-11 min-w-0 rounded-xl border border-(--glass-border) bg-(--glass) px-3 text-foreground focus-ring";

const CAPACIDADES = [2, 3, 4, 5];
const TOPE = 8;

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [capacidad, setCapacidad] = createSignal(3);
  const [error, setError] = createSignal<ErrorLru>("ninguno");
  let cache = nuevaCache(capacidad(), error());
  const apertura = (): PasoClase[] => [
    cache.inicio(
      "La caché es tuya. Escribe una clave y prueba poner y leer. Vigila las cuatro comprobaciones.",
    ),
  ];
  const r = usarRecorrido<PasoClase>({
    raiz: () => raiz,
    inicial: apertura,
    libre: true,
    tiempo: 800,
  });
  const angosto = usarAngostoLru(() => raiz);
  const [clave, setClave] = createSignal("");
  const [valor, setValor] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const expulsadas = new Set<string>();
  const leidas = new Set<string>();
  let protegida: string | undefined;
  let contador = 0;

  const lograr = (...ids: string[]) =>
    setLogrados(new Set([...logrados(), ...ids]));

  const cola = () => {
    const f = cache.foto();
    const id = f.lista.at(-1);
    return f.nodos.find((n) => n.id === id)?.clave;
  };

  const revisar = (pasos: PasoLru[], pedida: string, eraCola: boolean) => {
    const fases = new Set(pasos.map((p) => p.fase));
    const hechos: string[] = [];
    if (fases.has("acierto")) {
      hechos.push("acierto");
      leidas.add(pedida);
      if (eraCola) protegida = pedida;
    }
    if (fases.has("resucita")) hechos.push("muerto");
    const salio = pasos.find((p) => p.fase === "quita-lista");
    if (salio) {
      hechos.push("expulsa");
      const n = salio.foto.nodos.find((x) => x.id === salio.nodo);
      if (n) expulsadas.add(String(n.clave));
      if (protegida !== undefined && protegida !== String(n?.clave))
        hechos.push("salva");
    }
    if (fases.has("crea") || fases.has("actualiza")) protegida = undefined;
    if (fases.has("fallo") && expulsadas.has(pedida)) {
      hechos.push("fallo");
      if (leidas.has(pedida) && error() === "mover") hechos.push("pierde");
    }
    lograr(...hechos);
  };

  const operar = (op: "leer" | "poner") => {
    const k = leerClave(clave());
    if (k === undefined) {
      setAviso(
        "Escribe un entero o una palabra de hasta 8 letras, sin tildes.",
      );
      return;
    }
    if (op === "poner" && cache.foto().orden.length >= TOPE) {
      setAviso("La caché creció sin límite y ya no cabe aquí. Reiníciala.");
      return;
    }
    setAviso("");
    const pedida = String(k);
    const eraCola = pedida === String(cola());
    const pasos =
      op === "leer"
        ? cache.ejecutar(leer(k))
        : cache.ejecutar(poner(k, valor().trim() || `v${++contador}`));
    r.agregar(pasos);
    revisar(pasos, pedida, eraCola);
    if (op === "poner") {
      setClave("");
      setValor("");
    }
  };

  const reiniciar = () => {
    cache = nuevaCache(capacidad(), error());
    expulsadas.clear();
    leidas.clear();
    protegida = undefined;
    r.poner(apertura());
  };

  const chequeo = () => r.paso().chequeo;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos
        datos={[
          {
            nombre: "operación",
            valor: r.paso().llamada ?? "·",
            activa: Boolean(r.paso().llamada),
          },
          { nombre: "resultado", valor: r.paso().resultado ?? "·" },
          {
            nombre: "aciertos",
            valor: `${r.paso().aciertos ?? 0} de ${(r.paso().aciertos ?? 0) + (r.paso().fallos ?? 0)}`,
          },
        ]}
      />
      <Escenario paso={r.paso} angosto={angosto} compacto />
      <Show when={chequeo()}>{(q) => <Chequeos q={q()} />}</Show>
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            operar("poner");
          }}
        >
          <label class="flex min-w-24 flex-1 flex-col gap-1 type-caption">
            Clave
            <input
              class={`${CAMPO} font-mono`}
              value={clave()}
              onInput={(e) => setClave(e.currentTarget.value)}
              maxlength={9}
              autocomplete="off"
              placeholder="1 o gato"
            />
          </label>
          <label class="flex min-w-24 flex-1 flex-col gap-1 type-caption">
            Valor
            <input
              class={`${CAMPO} font-mono`}
              value={valor()}
              onInput={(e) => setValor(e.currentTarget.value)}
              maxlength={6}
              autocomplete="off"
              placeholder="opcional"
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Poner
          </button>
          <button type="button" class={BOTON} onClick={() => operar("leer")}>
            Leer
          </button>
        </form>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
        <div class="flex flex-wrap items-center gap-x-5 gap-y-1 type-caption">
          <label class="flex items-center gap-2">
            Capacidad
            <select
              class={CAMPO}
              onChange={(e) => {
                setCapacidad(Number(e.currentTarget.value));
                reiniciar();
              }}
            >
              <For each={CAPACIDADES}>
                {(v) => (
                  <option value={v} selected={v === capacidad()}>
                    {v}
                  </option>
                )}
              </For>
            </select>
          </label>
          <For each={Object.keys(ERRORES) as ErrorLru[]}>
            {(e) => (
              <label class="flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name="error-lru-libre"
                  checked={error() === e}
                  onChange={() => {
                    setError(e);
                    reiniciar();
                  }}
                />
                {ERRORES[e].nombre}
              </label>
            )}
          </For>
        </div>
      </div>
      <Lateral ancla={() => raiz} codigo={() => lineasDe(r.paso(), false)}>
        <Decir recorrido={r} reiniciar={reiniciar} />
        <Retos retos={RETOS} logrados={logrados()} />
      </Lateral>
    </div>
  );
}
