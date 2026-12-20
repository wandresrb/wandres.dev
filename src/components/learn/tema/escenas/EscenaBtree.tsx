/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createSignal,
  flush,
  untrack,
} from "solid-js";
import { ArbolB } from "@lib/study/escenas/b-tree";
import {
  KB,
  niveles,
  nivelesBinario,
  parejas,
} from "@lib/study/escenas/b-tree-disco";
import type { Dato } from "@lib/study/escenas/crecimiento-tipos";
import { mil, type PasoB } from "@lib/study/escenas/b-tree-foto";
import {
  FORMA,
  MIL_MILLONES,
  guionAnchos,
  guionBuscar,
  guionCuenta,
  guionNiveles,
  guionPartes,
  guionProblema,
  rangoDeHijo,
} from "@lib/study/escenas/b-tree-guiones";
import {
  guionBorrar,
  guionCascada,
  guionInsertar,
  guionSecuencia,
} from "@lib/study/escenas/b-tree-guiones-crecer";
import {
  CLAVES_RANGO,
  guionApagon,
  guionMas,
  guionRango,
  guionRompe,
} from "@lib/study/escenas/b-tree-guiones-mas";
import { Lateral } from "./comun";
import { Barras, Datos, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Tarjetas } from "./segmento-piezas";
import {
  ContadorDisco,
  PaginaVista,
  TiraVista,
  TorresVista,
  usarAngosto,
} from "./btree-disco";
import { EscenaLibre } from "./btree-libre";
import { TableroB } from "./btree-tablero";

const GUIONES = {
  problema: guionProblema,
  cuenta: guionCuenta,
  anchos: guionAnchos,
  partes: guionPartes,
  buscar: guionBuscar,
  insertar: guionInsertar,
  cascada: guionCascada,
  secuencia: guionSecuencia,
  borrar: guionBorrar,
  mas: guionMas,
  rompe: guionRompe,
} satisfies Record<string, () => PasoB[]>;

export type Capitulo =
  keyof typeof GUIONES | "niveles" | "rango" | "apagon" | "libre";

const HIJOS = [3, 4, 8, 16, 32, 64, 100, 128, 256, 512, 1024] as const;
const PAGINAS = [4, 8, 16, 32] as const;

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [hijos, setHijos] = createSignal(6);
  const [kb, setKb] = createSignal<number>(16);
  const [desde, setDesde] = createSignal(20);
  const [hasta, setHasta] = createSignal(60);
  const [conRegistro, setConRegistro] = createSignal(false);
  const [tocado, setTocado] = createSignal<number>();
  const guion = (): PasoB[] =>
    c === "niveles"
      ? guionNiveles(HIJOS[hijos()]!)
      : c === "rango"
        ? guionRango(desde(), hasta())
        : c === "apagon"
          ? guionApagon(conRegistro())
          : GUIONES[c]();
  const r = usarRecorrido<PasoB>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1700,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    r.i,
    () => {
      setTocado(undefined);
    },
    { defer: true },
  );
  createEffect(
    conRegistro,
    () => {
      r.poner(untrack(guion));
    },
    { defer: true },
  );

  const alFinal = () => r.i() === r.pasos().length - 1;
  const verPagina = () => c === "anchos" && alFinal();
  const hijosPagina = () => parejas(kb() * KB, 8, 8);
  const torres = () =>
    verPagina()
      ? {
          binario: nivelesBinario(MIL_MILLONES),
          ancho: niveles(hijosPagina(), MIL_MILLONES),
          hijos: hijosPagina(),
        }
      : r.paso().torres;
  const lecturas = () => (verPagina() ? torres()!.ancho : r.paso().lecturas);
  const tablaHijo = c === "partes" ? ArbolB.con(3, FORMA) : undefined;
  const tocar = (id: number) => {
    if (r.espera()) return r.responder(id);
    if (c === "partes") setTocado(tocado() === id ? undefined : id);
  };
  const foto = () => {
    const f = r.paso().foto;
    if (!f || c !== "partes" || !alFinal()) return f;
    const t = tocado();
    return {
      ...f,
      bloques: f.bloques.map((b) => ({
        ...b,
        elegible: b.id !== f.raiz,
        tono: b.id === t ? ("foco" as const) : b.tono,
        actual: b.id === t,
      })),
    };
  };
  const datos = (): readonly Dato[] => {
    const t = tocado();
    if (verPagina()) return [];
    if (t === undefined || !tablaHijo) return r.paso().datos ?? [];
    const h = rangoDeHijo(tablaHijo, t);
    return [
      {
        nombre: "este hijo admite",
        valor: h
          ? h.desde === undefined
            ? `menos de ${h.hasta}`
            : h.hasta === undefined
              ? `más de ${h.desde}`
              : `de ${h.desde} a ${h.hasta}`
          : "todo",
        activa: true,
      },
    ];
  };
  const elegirRango = (a: number, b: number) => {
    setDesde(a);
    setHasta(b);
    r.poner(guionRango(a, b));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "apagon"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={conRegistro()}
            onChange={(e) => setConRegistro(e.currentTarget.checked)}
          />
          Escribir antes en un registro
        </label>
      </Show>
      <Show when={lecturas() !== undefined}>
        <ContadorDisco
          valor={lecturas()!}
          nota={
            c === "problema" || c === "cuenta"
              ? undefined
              : "un bloque por nivel"
          }
        />
      </Show>
      <Datos datos={datos()} />
      <Show when={foto()}>
        {(f) => (
          <TableroB
            foto={f}
            angosto={angosto}
            tocarBloque={tocar}
            tocarClave={(v) => r.responder(v)}
          />
        )}
      </Show>
      <Show when={r.paso().tira}>
        {(t) => <TiraVista t={t()} angosto={angosto()} />}
      </Show>
      <Show when={r.paso().pagina}>
        {(p) => <PaginaVista p={p()} angosto={angosto()} />}
      </Show>
      <div
        class={
          c === "niveles" && r.paso().tabla
            ? "my-auto grid items-center gap-3 sm:grid-cols-2"
            : "contents"
        }
      >
        <Show when={torres()}>
          {(t) => (
            <TorresVista t={t()} angosto={angosto() || c === "niveles"} />
          )}
        </Show>
        <Show when={c === "niveles" && r.paso().tabla} keyed>
          {(t) => <Tabla columnas={t.columnas} filas={t.filas} />}
        </Show>
      </div>
      <Show when={verPagina()}>
        <fieldset class="m-0 flex flex-col gap-0.5 border-0 p-0">
          <legend class="type-caption text-muted-foreground">
            Tamaño de página
          </legend>
          <div class="flex flex-wrap gap-x-5">
            <For each={PAGINAS}>
              {(p) => (
                <label class="flex min-h-11 items-center gap-2 type-body-sm">
                  <input
                    type="radio"
                    name="pagina-btree"
                    checked={kb() === p}
                    onChange={() => setKb(p)}
                  />
                  {p} KB
                </label>
              )}
            </For>
          </div>
        </fieldset>
      </Show>
      <Show when={c === "niveles" && alFinal()}>
        <label class="flex flex-col gap-1 type-caption">
          <span>
            Hijos por nodo:{" "}
            <span class="font-mono">{mil(HIJOS[hijos()]!)}</span>
          </span>
          <input
            type="range"
            min="0"
            max={HIJOS.length - 1}
            value={hijos()}
            onInput={(e) => {
              setHijos(Number(e.currentTarget.value));
              flush();
              const nuevo = guionNiveles(HIJOS[hijos()]!);
              r.poner([nuevo.at(-1)!]);
            }}
          />
        </label>
      </Show>
      <Show when={c === "rango"}>
        <div class="grid grid-cols-2 gap-3">
          <label class="flex min-h-11 flex-col gap-1 type-caption">
            <span>
              Desde <span class="font-mono">{desde()}</span>
            </span>
            <input
              type="range"
              min="0"
              max={CLAVES_RANGO.length - 1}
              value={CLAVES_RANGO.indexOf(desde())}
              onChange={(e) => {
                const a = CLAVES_RANGO[Number(e.currentTarget.value)]!;
                elegirRango(a, Math.max(a, hasta()));
              }}
            />
          </label>
          <label class="flex min-h-11 flex-col gap-1 type-caption">
            <span>
              Hasta <span class="font-mono">{hasta()}</span>
            </span>
            <input
              type="range"
              min="0"
              max={CLAVES_RANGO.length - 1}
              value={CLAVES_RANGO.indexOf(hasta())}
              onChange={(e) => {
                const b = CLAVES_RANGO[Number(e.currentTarget.value)]!;
                elegirRango(Math.min(desde(), b), b);
              }}
            />
          </label>
        </div>
      </Show>
      <Show when={r.paso().tarjetas} keyed>
        {(t) => <Tarjetas tarjetas={t} />}
      </Show>
      <Show when={r.paso().filas} keyed>
        {(f) => <Barras titulo={r.paso().titulo ?? ""} filas={f} />}
      </Show>
      <Show when={c !== "niveles" && r.paso().tabla} keyed>
        {(t) => (
          <div class={r.paso().filas || torres() ? "" : "my-auto"}>
            <Tabla columnas={t.columnas} filas={t.filas} />
          </div>
        )}
      </Show>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

export default function EscenaBtree(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo !== "libre" && props.capitulo}
      fallback={<EscenaLibre />}
      keyed
    >
      {(c) => <EscenaGuion capitulo={c} />}
    </Show>
  );
}
