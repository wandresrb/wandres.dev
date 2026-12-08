/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import {
  guionCifras,
  guionIngenua,
  guionModulo,
  guionMover,
  guionPolinomio,
  guionPorque,
} from "@lib/study/escenas/rodante-guiones";
import { guionColision, guionRabin } from "@lib/study/escenas/rodante-rabin";
import {
  guionAdversario,
  guionColisiones,
  guionCosto,
  guionElegir,
  guionResumen,
  guionRompe,
  guionTrozos,
  pasoAtaque,
  pasoElegir,
} from "@lib/study/escenas/rodante-medidas";
import {
  guionPrefijos,
  guionRepetida,
  guionSubcadenas,
  pasoRango,
} from "@lib/study/escenas/rodante-prefijos";
import type { PasoRodante } from "@lib/study/escenas/rodante-tipos";
import { usarAngosto } from "./binaria-cinta";
import { BOTON, Lateral } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Escenario, lineasDe } from "./rodante-escenario";
import { EscenaRodanteLibre } from "./rodante-libre";
import { numeroAlAzar } from "@lib/azar";

const GUIONES = {
  ingenua: guionIngenua,
  cifras: guionCifras,
  polinomio: guionPolinomio,
  mover: guionMover,
  porque: guionPorque,
  modulo: guionModulo,
  rabin: guionRabin,
  colision: () => guionColision(),
  colisiones: guionColisiones,
  costo: guionCosto,
  adversario: guionAdversario,
  prefijos: guionPrefijos,
  subcadenas: guionSubcadenas,
  repetida: guionRepetida,
  trozos: guionTrozos,
  elegir: guionElegir,
  rompe: guionRompe,
  resumen: guionResumen,
} as const;

export type Capitulo = keyof typeof GUIONES | "libre";

const CAMPO =
  "min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

function Elegir(props: {
  nombre: string;
  valor: number;
  opciones: readonly { valor: number; etiqueta: string }[];
  cambiar: (v: number) => void;
}) {
  return (
    <label class="flex items-center gap-2 type-caption">
      {props.nombre}
      <select
        class={CAMPO}
        onChange={(e) => props.cambiar(Number(e.currentTarget.value))}
      >
        <For each={props.opciones}>
          {(o) => (
            <option value={o.valor} selected={o.valor === props.valor}>
              {o.etiqueta}
            </option>
          )}
        </For>
      </select>
    </label>
  );
}

const numeros = (lista: readonly number[]) =>
  lista.map((v) => ({ valor: v, etiqueta: v.toLocaleString("es") }));

const CASILLAS = [0, 1, 2, 3, 4, 5];

function EscenaGuion(props: { capitulo: keyof typeof GUIONES }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoRodante>({
    raiz: () => raiz,
    inicial: GUIONES[props.capitulo],
    tiempo: 2000,
  });
  const angosto = usarAngosto(() => raiz);
  const [tocado, setTocado] = createSignal(false);
  const [confiar, setConfiar] = createSignal(false);
  const [a, setA] = createSignal(0);
  const [c, setC] = createSignal(4);
  const [base, setBase] = createSignal(31);
  const [modulo, setModulo] = createSignal(101);

  const visto = createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
  const tocable = () => {
    const p = r.espera();
    return Boolean(p && !p.opciones);
  };
  const conMandos = () => tocado() || r.i() === r.pasos().length - 1;
  const reiniciar = () => {
    setTocado(false);
    setConfiar(false);
    r.poner(GUIONES[props.capitulo]());
  };
  const rango = (x: number, y: number) => {
    if (x >= y) return;
    setTocado(true);
    r.poner([pasoRango("31415", 10, x, y)]);
  };
  const elegir = (b: number, m: number) => {
    setTocado(true);
    r.poner([pasoElegir(b, m)]);
  };
  const sortear = () => {
    setTocado(true);
    r.poner([pasoAtaque(1000 + numeroAlAzar(1_000_000))]);
  };

  const mandos: Partial<Record<Capitulo, () => JSX.Element>> = {
    colision: () => (
      <label class="flex min-h-11 items-center gap-2 type-caption">
        <input
          type="checkbox"
          checked={confiar()}
          onChange={(e) => {
            setTocado(true);
            setConfiar(e.currentTarget.checked);
            r.poner(guionColision(e.currentTarget.checked));
          }}
        />
        Confiar en el hash, sin comparar letras (el error)
      </label>
    ),
    adversario: () => (
      <button type="button" class={BOTON} onClick={sortear}>
        Sortear otra base
      </button>
    ),
    prefijos: () => (
      <>
        <Elegir
          nombre="a"
          valor={a()}
          opciones={numeros(CASILLAS.slice(0, 5))}
          cambiar={(v) => {
            setA(v);
            rango(v, c());
          }}
        />
        <Elegir
          nombre="b"
          valor={c()}
          opciones={numeros(CASILLAS.slice(1))}
          cambiar={(v) => {
            setC(v);
            rango(a(), v);
          }}
        />
        <Show when={a() >= c()}>
          <span role="alert" class="type-caption text-destructive">
            a debe ser menor que b.
          </span>
        </Show>
      </>
    ),
    elegir: () => (
      <>
        <Elegir
          nombre="Base"
          valor={base()}
          opciones={numeros([2, 10, 16, 31, 256, 257])}
          cambiar={(v) => {
            setBase(v);
            elegir(v, modulo());
          }}
        />
        <Elegir
          nombre="Módulo"
          valor={modulo()}
          opciones={numeros([13, 101, 256, 257, 1_000_003])}
          cambiar={(v) => {
            setModulo(v);
            elegir(base(), v);
          }}
        />
      </>
    ),
  };
  const mando = mandos[props.capitulo];

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Escenario
        paso={visto}
        angosto={angosto}
        tocable={tocable}
        tocar={(k) => r.responder(k)}
      />
      <Show when={mando && conMandos()}>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3">
          {mando?.()}
        </div>
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(visto(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} {...(mando ? { reiniciar } : {})} />
      </Lateral>
    </div>
  );
}

export default function EscenaRodante(props: { capitulo: Capitulo }) {
  return (
    <>
      {props.capitulo === "libre" ? (
        <EscenaRodanteLibre />
      ) : (
        <EscenaGuion capitulo={props.capitulo} />
      )}
    </>
  );
}
