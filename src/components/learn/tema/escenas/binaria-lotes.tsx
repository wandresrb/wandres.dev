/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, onSettled } from "solid-js";
import {
  CODIGO_LOTES,
  guionLotes,
  type PasoLote,
} from "@lib/study/escenas/diccionario-lotes";
import { Dato, ESCENARIO } from "./binaria-cinta";
import { Lateral, reducido } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

function Celda(props: {
  valor: number;
  foco?: boolean;
  leida?: boolean;
  entra?: boolean;
}) {
  let el: HTMLSpanElement | undefined;
  onSettled(() => {
    if (!el || !props.entra || reducido()) return;
    gsap.from(el, { y: -36, opacity: 0, duration: 0.4, ease: "power2.out" });
  });
  return (
    <span
      ref={el}
      class={[
        "grid h-14 place-items-center rounded-xl border-[1.5px] font-mono text-base font-semibold transition-colors duration-200",
        props.foco
          ? "border-gold bg-gold/25"
          : props.leida
            ? "border-border opacity-40"
            : "border-border bg-card",
      ]}
    >
      {props.valor}
    </span>
  );
}

function Fila(props: {
  titulo: string;
  valores: readonly number[];
  cabeza?: number | undefined;
  tope?: number;
  entra?: boolean;
  foco?: number | undefined;
}) {
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">{props.titulo}</span>
      <div class="grid grid-cols-6 gap-1 sm:grid-cols-12">
        <For each={props.valores}>
          {(v, k) => (
            <Celda
              valor={v}
              foco={k() === props.cabeza || v === props.foco}
              leida={props.cabeza !== undefined && k() < props.cabeza}
              entra={Boolean(props.entra)}
            />
          )}
        </For>
        <For
          each={Array.from({
            length: Math.max(0, (props.tope ?? 0) - props.valores.length),
          })}
        >
          {() => (
            <span
              aria-hidden="true"
              class="h-14 rounded-xl border-[1.5px] border-dashed border-border"
            />
          )}
        </For>
      </div>
    </div>
  );
}

export function EscenaLotes() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoLote>({
    raiz: () => raiz,
    inicial: guionLotes,
    tiempo: 1100,
  });
  const lineas = () =>
    CODIGO_LOTES.map((l) => ({
      texto: l.texto,
      activa: l.fases?.includes(r.paso().fase) ?? false,
    }));
  const mezclando = () => r.paso().fase === "mezcla";
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
        <Dato
          nombre={mezclando() ? "escrituras de la mezcla" : "escrituras"}
          valor={String(r.paso().escrituras)}
          activa
        />
        <Show
          when={r.paso().sueltas !== undefined}
          fallback={<Dato nombre="valores movidos del grande" valor="0" />}
        >
          <Dato
            nombre="moverían las altas sueltas"
            valor={String(r.paso().sueltas)}
            error
          />
        </Show>
      </div>
      <div class={`${ESCENARIO} gap-5`}>
        <Fila
          titulo="Array grande, ordenado"
          valores={r.paso().grande}
          cabeza={mezclando() ? r.paso().i : undefined}
          foco={r.paso().fase === "consulta" ? r.paso().x : undefined}
        />
        <Fila
          titulo="Búfer, sin ordenar"
          valores={r.paso().bufer}
          tope={4}
          cabeza={mezclando() ? r.paso().j : undefined}
          foco={
            r.paso().fase === "alta" || r.paso().fase === "consulta"
              ? r.paso().x
              : undefined
          }
          entra
        />
        <Show when={mezclando()}>
          <Fila
            titulo="Resultado de la mezcla"
            valores={r.paso().salida}
            entra
          />
        </Show>
      </div>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
