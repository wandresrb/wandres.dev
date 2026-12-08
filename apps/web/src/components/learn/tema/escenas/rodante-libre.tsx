/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  ingenua,
  leerTexto,
  rabinKarp,
} from "@lib/study/escenas/hashing-de-cadenas";
import { CODIGO_RABIN, pasosRabin } from "@lib/study/escenas/rodante-rabin";
import type { PasoRodante } from "@lib/study/escenas/rodante-tipos";
import { usarAngosto } from "./binaria-cinta";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Escenario, lineasDe } from "./rodante-escenario";

const MAX_TEXTO = 24;
const MAX_PATRON = 8;

const RETOS = [
  { id: "hallar", texto: "Encuentra tu patrón dentro de tu texto." },
  {
    id: "colision",
    texto: "Provoca una colisión: dos hashes iguales con letras distintas.",
  },
  {
    id: "caro",
    texto:
      "Haz que letra a letra gaste el triple de comparaciones que letras tiene el texto.",
  },
  {
    id: "mentira",
    texto: "Enciende el error y consigue que anuncie una coincidencia falsa.",
  },
] as const;

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

interface Cuenta {
  ingenua: number;
  rabin: number;
  falsas: number;
}

export function EscenaRodanteLibre() {
  let raiz: HTMLDivElement | undefined;
  const apertura = (): PasoRodante => ({
    texto:
      "El texto y el patrón son tuyos. Baja el módulo para provocar colisiones, y enciende el error cuando quieras romperlo.",
    codigo: CODIGO_RABIN,
    activa: 0,
    tira: { letras: "abracadabra", valores: true },
  });
  const r = usarRecorrido<PasoRodante>({
    raiz: () => raiz,
    inicial: () => [apertura()],
    libre: true,
    tiempo: 1300,
  });
  const angosto = usarAngosto(() => raiz);
  const [texto, setTexto] = createSignal("abracadabra");
  const [patron, setPatron] = createSignal("abra");
  const [b, setB] = createSignal(10);
  const [m, setM] = createSignal(13);
  const [confiar, setConfiar] = createSignal(false);
  const [error, setError] = createSignal("");
  const [cuenta, setCuenta] = createSignal<Cuenta>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const lograr = (id: string) => {
    if (!logrados().has(id)) setLogrados(new Set([...logrados(), id]));
  };
  const correr = () => {
    const t = leerTexto(texto(), MAX_TEXTO);
    const p = leerTexto(patron(), MAX_PATRON);
    if (!t)
      return void setError(`Escribe hasta ${MAX_TEXTO} letras en el texto.`);
    if (!p)
      return void setError(`Escribe hasta ${MAX_PATRON} letras en el patrón.`);
    if (p.length > t.length)
      return void setError("El patrón no puede ser más largo que el texto.");
    setError("");
    const llano = ingenua(t, p);
    const rk = rabinKarp(t, p, b(), m());
    setCuenta({
      ingenua: llano.comparaciones,
      rabin: rk.letras,
      falsas: rk.falsas,
    });
    r.agregar(pasosRabin(t, p, b(), m(), { confiar: confiar() }));
    if (llano.encontrados.length) lograr("hallar");
    if (rk.falsas) lograr("colision");
    if (llano.comparaciones >= 3 * t.length) lograr("caro");
    if (confiar() && rk.falsas) lograr("mentira");
  };

  const resumen = createMemo(() => {
    const c = cuenta();
    if (!c) return [];
    return [
      { nombre: "letra a letra", valor: String(c.ingenua) },
      { nombre: "Rabin-Karp", valor: String(c.rabin), activa: true },
      { nombre: "falsas", valor: String(c.falsas) },
    ];
  });

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Escenario paso={r.paso} angosto={angosto} />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <Datos datos={resumen()} />
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            correr();
          }}
        >
          <label class="flex min-w-40 flex-2 flex-col gap-1 type-caption">
            Texto
            <input
              class={CAMPO}
              value={texto()}
              onInput={(e) => setTexto(e.currentTarget.value)}
              maxlength={MAX_TEXTO}
              autocomplete="off"
              spellcheck="false"
            />
          </label>
          <label class="flex min-w-24 flex-1 flex-col gap-1 type-caption">
            Patrón
            <input
              class={CAMPO}
              value={patron()}
              onInput={(e) => setPatron(e.currentTarget.value)}
              maxlength={MAX_PATRON}
              autocomplete="off"
              spellcheck="false"
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Buscar
          </button>
        </form>
        <Show when={error()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {error()}
          </p>
        </Show>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 type-caption">
          <label class="flex items-center gap-2">
            Base
            <select
              class="min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring"
              onChange={(e) => setB(Number(e.currentTarget.value))}
            >
              <For each={[10, 31, 256]}>
                {(v) => (
                  <option value={v} selected={v === b()}>
                    {v}
                  </option>
                )}
              </For>
            </select>
          </label>
          <label class="flex items-center gap-2">
            Módulo
            <select
              class="min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring"
              onChange={(e) => setM(Number(e.currentTarget.value))}
            >
              <For each={[7, 13, 101, 1009, 1_000_003]}>
                {(v) => (
                  <option value={v} selected={v === m()}>
                    {v.toLocaleString("es")}
                  </option>
                )}
              </For>
            </select>
          </label>
          <label class="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={confiar()}
              onChange={(e) => setConfiar(e.currentTarget.checked)}
            />
            Confiar en el hash (el error)
          </label>
          <button
            type="button"
            class={BOTON}
            onClick={() => {
              setCuenta(undefined);
              r.poner([apertura()]);
            }}
          >
            Limpiar
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(r.paso(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
