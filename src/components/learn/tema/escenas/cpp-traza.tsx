/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createMemo,
  createSignal,
  flush,
  onCleanup,
  onSettled,
  type Accessor,
} from "solid-js";
import type { PasoTraza, Prediccion } from "@lib/study/escenas/cpp-traza";
import { DISCRETO, Lateral, usarControl } from "./comun";

const TIEMPO = 1500;
const ANGOSTO = 620;

export interface Traza<F> {
  pasos: Accessor<readonly PasoTraza<F>[]>;
  paso: Accessor<PasoTraza<F>>;
  espera: Accessor<Prediccion | undefined>;
  aviso: Accessor<string>;
  elegida: Accessor<string | undefined>;
  angosto: Accessor<boolean>;
  responder: (id: string) => void;
  reiniciar: () => void;
  poner: (pasos: readonly PasoTraza<F>[], sonar?: boolean) => void;
  anadir: (pasos: readonly PasoTraza<F>[]) => void;
  teclas: (e: KeyboardEvent) => void;
}

export function usarTraza<F>(o: {
  ancla: () => HTMLElement | undefined;
  inicial: () => readonly PasoTraza<F>[];
}): Traza<F> {
  const [pasos, setPasos] = createSignal(o.inicial());
  const [i, setI] = createSignal(0);
  const [resueltos, setResueltos] = createSignal<ReadonlySet<number>>(
    new Set(),
  );
  const [aviso, setAviso] = createSignal("");
  const [elegida, setElegida] = createSignal<string>();
  const [corriendo, setCorriendo] = createSignal(false);
  const [angosto, setAngosto] = createSignal(false);
  let reloj: ReturnType<typeof setTimeout> | undefined;

  const paso = createMemo(() => pasos()[i()]!);
  const espera = createMemo(() =>
    resueltos().has(i()) ? undefined : paso().predice,
  );
  const parar = () => {
    clearTimeout(reloj);
    setCorriendo(false);
  };
  const ir = (k: number) => {
    setI(k);
    setAviso("");
    setElegida(undefined);
  };
  const avanzar = () => {
    if (espera() || i() >= pasos().length - 1) return false;
    ir(i() + 1);
    return true;
  };
  const programar = () => {
    clearTimeout(reloj);
    if (!corriendo()) return;
    reloj = setTimeout(() => {
      if (avanzar()) programar();
      else setCorriendo(false);
    }, TIEMPO);
  };
  const alternar = () => {
    if (corriendo()) return parar();
    if (i() >= pasos().length - 1) ir(0);
    setCorriendo(true);
    flush();
    programar();
  };
  const poner = (nuevos: readonly PasoTraza<F>[], sonar = false) => {
    parar();
    setPasos(nuevos);
    setResueltos(new Set<number>());
    ir(0);
    if (sonar) {
      setCorriendo(true);
      flush();
      programar();
    }
  };
  const anadir = (nuevos: readonly PasoTraza<F>[]) => {
    parar();
    const desde = pasos().length;
    setPasos([...pasos(), ...nuevos]);
    ir(desde);
  };
  const responder = (id: string) => {
    const p = espera();
    if (!p) return;
    setElegida(id);
    if (id !== p.respuesta) return setAviso(p.pista);
    setResueltos((prev) => new Set([...prev, i()]));
    setAviso("");
    if (corriendo()) programar();
  };

  onSettled(() => {
    const raiz = o.ancla();
    if (!raiz) return;
    const medir = () => setAngosto(raiz.clientWidth < ANGOSTO);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(raiz);
    return () => observador.disconnect();
  });
  onCleanup(() => clearTimeout(reloj));

  usarControl(o.ancla, {
    siguiente: () => {
      parar();
      return avanzar();
    },
    anterior: () => {
      parar();
      if (i() === 0) return false;
      ir(i() - 1);
      return true;
    },
    alternar,
    pausar: parar,
    estado: () => ({
      i: i(),
      total: pasos().length,
      sonando: corriendo(),
      bloqueada: Boolean(espera()),
    }),
  });

  return {
    pasos,
    paso,
    espera,
    aviso,
    elegida,
    angosto,
    responder,
    reiniciar: () => poner(o.inicial()),
    poner,
    anadir,
    teclas: (e) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        parar();
        avanzar();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        parar();
        ir(Math.max(0, i() - 1));
      }
    },
  };
}

export function Rico(props: { texto: string }) {
  const trozos = () => props.texto.split(/(`[^`]+`|\*\*[^*]+\*\*)/);
  return (
    <For each={trozos()}>
      {(t) =>
        t.startsWith("`") ? (
          <code>{t.slice(1, -1)}</code>
        ) : t.startsWith("**") ? (
          <strong>{t.slice(2, -2)}</strong>
        ) : (
          t
        )
      }
    </For>
  );
}

export function LateralTraza<F>(props: {
  ancla: () => HTMLElement | undefined;
  traza: Traza<F>;
  codigo: () => readonly string[];
  alReiniciar?: () => void;
}) {
  const t = props.traza;
  const lineas = () =>
    (t.paso().codigo ?? props.codigo()).map((texto, k) => ({
      texto,
      activa: t.paso().lineas.includes(k),
    }));
  return (
    <Lateral ancla={props.ancla} codigo={lineas}>
      <div aria-live="polite" class="min-h-16 type-body">
        <Show
          when={t.espera()}
          fallback={
            <p class="m-0">
              <Rico texto={t.paso().texto} />
            </p>
          }
          keyed
        >
          {(p) => (
            <div class="flex flex-col gap-2">
              <p class="m-0 font-semibold">
                <Rico texto={p.pregunta} />
              </p>
              <For each={p.opciones}>
                {(o) => (
                  <button
                    type="button"
                    class="ej-opcion cpp-opcion text-left focus-ring"
                    data-mal={
                      t.elegida() === o.id && t.aviso() ? "" : undefined
                    }
                    onClick={() => t.responder(o.id)}
                  >
                    <span>
                      <Rico texto={o.texto} />
                    </span>
                  </button>
                )}
              </For>
              <Show when={t.aviso()}>
                <p class="m-0 text-muted-foreground">
                  <span class="text-destructive">No.</span>{" "}
                  <Rico texto={t.aviso()} />
                </p>
              </Show>
            </div>
          )}
        </Show>
      </div>
      <button
        type="button"
        class={`${DISCRETO} self-start`}
        onClick={() => (props.alReiniciar ?? t.reiniciar)()}
      >
        Reiniciar
      </button>
    </Lateral>
  );
}

export function Retos(props: {
  retos: readonly { id: string; texto: string }[];
  logrados: () => ReadonlySet<string>;
}) {
  return (
    <ul class="m-0 flex list-none flex-col gap-1.5 p-0 type-body-sm">
      <For each={props.retos}>
        {(r) => {
          const hecho = () => props.logrados().has(r.id);
          return (
            <li class="flex items-start gap-2">
              <span
                aria-hidden="true"
                class={hecho() ? "text-gold-text" : "text-muted-foreground"}
              >
                {hecho() ? "✓" : "○"}
              </span>
              <span>
                <Rico texto={r.texto} />
                <span class="sr-only">
                  {hecho() ? " Logrado." : " Pendiente."}
                </span>
              </span>
            </li>
          );
        }}
      </For>
    </ul>
  );
}

export function Selector<T extends string>(props: {
  nombre: string;
  valor: () => T;
  opciones: readonly { id: T; texto: string }[];
  alCambiar: (v: T) => void;
}) {
  return (
    <label class="flex min-w-40 flex-1 flex-col gap-1 type-caption">
      {props.nombre}
      <select
        class="cpp-campo font-mono"
        value={props.valor()}
        onChange={(e) => props.alCambiar(e.currentTarget.value as T)}
      >
        <For each={props.opciones}>
          {(o) => (
            <option value={o.id} selected={o.id === props.valor()}>
              {o.texto}
            </option>
          )}
        </For>
      </select>
    </label>
  );
}
