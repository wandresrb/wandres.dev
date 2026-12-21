/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Lateral, type LineaCodigo } from "./comun";
import { Relato, usarAngosto, usarGuion } from "./meson-comun";

export interface Prediccion {
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

export interface PasoBase {
  texto: string;
  lineas?: readonly number[];
  predice?: Prediccion;
}

export interface Contexto<P extends PasoBase> {
  paso: () => P;
  i: () => number;
  esperando: () => boolean;
  angosto: () => boolean;
}

export function Marco<P extends PasoBase>(props: {
  pasos: readonly P[];
  libre?: boolean;
  codigo: (paso: P) => readonly string[];
  texto?: () => string;
  alReiniciar?: () => void;
  alMoverse?: () => void;
  lateral?: (c: Contexto<P>) => JSX.Element;
  children: (c: Contexto<P>) => JSX.Element;
}) {
  let raiz: HTMLDivElement | undefined;
  const [aviso, setAviso] = createSignal("");
  const angosto = usarAngosto(() => raiz);
  const g = usarGuion({
    ancla: () => raiz,
    pasos: () => props.pasos,
    ...(props.libre ? { libre: true } : {}),
    alMoverse: () => {
      setAviso("");
      props.alMoverse?.();
    },
  });
  const contexto: Contexto<P> = {
    paso: g.paso,
    i: g.i,
    esperando: () => Boolean(g.espera()),
    angosto,
  };
  const elegir = (o: string) => {
    const p = g.espera();
    if (!p) return;
    if (o === p.respuesta) g.resolver();
    else setAviso(p.pista);
  };
  const lineas = (): LineaCodigo[] =>
    props.codigo(g.paso()).map((texto, k) => ({
      texto,
      activa: g.paso().lineas?.includes(k) ?? false,
    }));
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex min-w-0 flex-col gap-4 p-3 sm:p-5"
    >
      <div class="gui-escenario">{props.children(contexto)}</div>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          texto={() => props.texto?.() ?? g.paso().texto}
          aviso={aviso}
          opciones={() => g.espera()?.opciones}
          alElegir={elegir}
          alReiniciar={() => {
            setAviso("");
            if (props.libre) props.alReiniciar?.();
            else g.reiniciar();
          }}
        >
          {props.lateral?.(contexto)}
        </Relato>
      </Lateral>
    </div>
  );
}

export function Ficha(props: {
  titulo?: string;
  estado?: "normal" | "activa" | "rota" | "ok" | "apagada" | "nueva";
  mono?: boolean;
  children?: JSX.Element;
  etiqueta?: string;
}) {
  return (
    <div
      role={props.etiqueta ? "group" : undefined}
      aria-label={props.etiqueta}
      class="gui-ficha flex min-w-0 flex-col gap-1 rounded-2xl p-3 sm:p-4"
      data-estado={props.estado ?? "normal"}
    >
      <Show when={props.titulo}>
        <p
          class={[
            "m-0 type-caption text-muted-foreground",
            props.mono ? "font-mono" : "",
          ]}
        >
          {props.titulo}
        </p>
      </Show>
      {props.children}
    </div>
  );
}

export function Linea(props: {
  texto: string;
  foco?: boolean;
  tachada?: boolean;
}) {
  return (
    <p
      class="gui-linea m-0 font-mono text-sm sm:text-base"
      data-foco={props.foco ? "" : undefined}
      data-tachada={props.tachada ? "" : undefined}
    >
      {props.texto}
    </p>
  );
}

export function Lineas(props: {
  lista: readonly string[];
  foco?: (k: number) => boolean;
}) {
  return (
    <For each={props.lista}>
      {(t, k) => <Linea texto={t} foco={props.foco?.(k()) ?? false} />}
    </For>
  );
}

export function Salida(props: {
  rotulo: string;
  lineas: readonly string[];
  roto?: boolean;
}) {
  return (
    <div class="flex flex-col gap-1">
      <p class="m-0 type-caption text-muted-foreground">{props.rotulo}</p>
      <pre
        class="gui-salida m-0 rounded-xl p-3 font-mono text-xs whitespace-pre-wrap sm:text-sm"
        data-roto={props.roto ? "" : undefined}
      >
        {props.lineas.join("\n")}
      </pre>
    </div>
  );
}
