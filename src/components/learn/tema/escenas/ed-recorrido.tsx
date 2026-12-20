/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onCleanup,
  type Accessor,
} from "solid-js";
import { BOTON, DISCRETO, usarControl } from "./comun";

export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export interface PasoBase {
  texto: string;
  predice?: Pregunta | undefined;
}

const TIEMPO = 1400;

export interface Recorrido<P extends PasoBase> {
  pasos: Accessor<readonly P[]>;
  i: Accessor<number>;
  paso: Accessor<P>;
  espera: Accessor<Pregunta | undefined>;
  aviso: Accessor<string>;
  sonando: Accessor<boolean>;
  responder: (valor: string | number) => void;
  poner: (pasos: readonly P[]) => void;
  agregar: (pasos: readonly P[]) => void;
  teclas: (e: KeyboardEvent) => void;
}

export function usarRecorrido<P extends PasoBase>(opciones: {
  raiz: () => HTMLElement | undefined;
  inicial: () => readonly P[];
  libre?: boolean;
  tiempo?: number;
  etiqueta?: () => string | undefined;
}): Recorrido<P> {
  const [pasos, setPasos] = createSignal<readonly P[]>(opciones.inicial());
  const [i, setI] = createSignal(0);
  const [resueltos, setResueltos] = createSignal<ReadonlySet<number>>(
    new Set(),
  );
  const [aviso, setAviso] = createSignal("");
  const [sonando, setSonando] = createSignal(false);
  let reloj: ReturnType<typeof setTimeout> | undefined;

  const paso = createMemo(() => pasos()[i()]!);
  const espera = createMemo(() =>
    paso().predice && !resueltos().has(i()) ? paso().predice : undefined,
  );

  const parar = () => {
    clearTimeout(reloj);
    setSonando(false);
  };
  const avanzar = () => {
    if (espera() || i() >= pasos().length - 1) return false;
    setI(i() + 1);
    setAviso("");
    return true;
  };
  const programar = () => {
    clearTimeout(reloj);
    if (!sonando()) return;
    reloj = setTimeout(() => {
      if (avanzar()) programar();
      else setSonando(false);
    }, opciones.tiempo ?? TIEMPO);
  };
  const alternar = () => {
    if (sonando()) return parar();
    if (i() >= pasos().length - 1) setI(0);
    setSonando(true);
    flush();
    programar();
  };
  const retroceder = () => {
    if (opciones.libre || i() === 0) return false;
    setI(i() - 1);
    setAviso("");
    return true;
  };
  const responder = (valor: string | number) => {
    const p = espera();
    if (!p) return;
    if (valor !== p.respuesta) return void setAviso(p.pista);
    setResueltos((prev) => new Set([...prev, i()]));
    setAviso("");
    if (sonando()) programar();
  };
  const poner = (nuevos: readonly P[]) => {
    parar();
    setPasos(nuevos);
    setI(0);
    setResueltos(new Set<number>());
    setAviso("");
  };
  const agregar = (nuevos: readonly P[]) => {
    flush();
    const desde = pasos().length;
    setPasos([...pasos(), ...nuevos]);
    setI(desde);
    setAviso("");
    setSonando(true);
    flush();
    programar();
  };

  usarControl(opciones.raiz, {
    siguiente: () => {
      parar();
      return avanzar();
    },
    anterior: () => {
      parar();
      return retroceder();
    },
    alternar,
    pausar: parar,
    estado: () => {
      const etiqueta = opciones.etiqueta?.();
      return {
        i: i(),
        total: pasos().length,
        sonando: sonando(),
        bloqueada: Boolean(espera()),
        ...(etiqueta ? { etiqueta } : {}),
      };
    },
  });
  createEffect(
    () => espera(),
    (e) => {
      if (e) clearTimeout(reloj);
    },
  );
  onCleanup(() => clearTimeout(reloj));

  const teclas = (e: KeyboardEvent) => {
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
      retroceder();
    }
  };

  return {
    pasos,
    i,
    paso,
    espera,
    aviso,
    sonando,
    responder,
    poner,
    agregar,
    teclas,
  };
}

export function Decir<P extends PasoBase>(props: {
  recorrido: Recorrido<P>;
  reiniciar?: () => void;
}) {
  const r = props.recorrido;
  return (
    <>
      <div aria-live="polite" class="min-h-16 type-body">
        <Show
          when={r.espera()}
          fallback={<p class="m-0">{r.paso().texto}</p>}
          keyed
        >
          {(p) => (
            <div class="flex flex-col gap-2">
              <p class="m-0 font-semibold">Antes de verlo: {p.enunciado}</p>
              <Show when={r.aviso()}>
                <p class="m-0 text-muted-foreground">{r.aviso()}</p>
              </Show>
              <Show when={p.opciones}>
                <div class="flex flex-wrap gap-2">
                  <For each={p.opciones}>
                    {(o) => (
                      <button
                        type="button"
                        data-opcion
                        class={BOTON}
                        onClick={() => r.responder(o.valor)}
                      >
                        {o.etiqueta}
                      </button>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          )}
        </Show>
      </div>
      <Show when={props.reiniciar}>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={() => props.reiniciar?.()}
        >
          Reiniciar
        </button>
      </Show>
    </>
  );
}

export function Retos(props: {
  retos: readonly { id: string; texto: string }[];
  logrados: ReadonlySet<string>;
}) {
  return (
    <ul class="m-0 flex list-none flex-col gap-1.5 p-0 type-body-sm">
      <For each={props.retos}>
        {(r) => (
          <li class="flex items-start gap-2">
            <span
              aria-hidden="true"
              class={
                props.logrados.has(r.id)
                  ? "text-gold-text"
                  : "text-muted-foreground"
              }
            >
              {props.logrados.has(r.id) ? "✓" : "○"}
            </span>
            <span>
              {r.texto}
              <span class="sr-only">
                {props.logrados.has(r.id) ? " Logrado." : " Pendiente."}
              </span>
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}
