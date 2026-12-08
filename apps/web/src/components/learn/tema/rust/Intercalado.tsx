/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  alAzar,
  avanzar,
  bloqueo,
  inicial,
  terminado,
  veredicto,
  type Escenario,
} from "@lib/study/escenas/rust-intercalado";
import { styled } from "@ui/solid/style";
import "./intercalado.css";

export default function Intercalado(props: {
  escenario: Escenario;
  etiqueta: string;
}) {
  const e = () => props.escenario;
  const [estado, setEstado] = createSignal(inicial(props.escenario));
  const [finales, setFinales] = createSignal<ReadonlyMap<number, number>>(
    new Map(),
  );
  const [ultimo, setUltimo] = createSignal<number | undefined>();
  const fallo = createMemo(() => veredicto(e(), estado()));
  const candados = createMemo(() =>
    [
      ...new Set(
        e().hilos.flatMap((h) =>
          h.pasos.flatMap((p) =>
            "toma" in p.op
              ? [p.op.toma]
              : "suelta" in p.op
                ? [p.op.suelta]
                : p.op.candado
                  ? [p.op.candado]
                  : [],
          ),
        ),
      ),
    ].map((c) => ({ c, dueno: estado().candados[c] })),
  );
  const variables = () => Object.keys(e().valores);
  const cambio = (v: string) => estado().eventos.at(-1)?.escribe === v;

  const anotar = (s: ReturnType<typeof inicial>) => {
    const v = veredicto(e(), s);
    if (v && v.tipo !== "atascado")
      setFinales((m) => new Map(m).set(v.final, (m.get(v.final) ?? 0) + 1));
  };
  const paso = (h: number) => {
    const s = avanzar(e(), estado(), h);
    setUltimo(h);
    setEstado(s);
    if (terminado(e(), s)) anotar(s);
  };
  const reiniciar = () => {
    setUltimo(undefined);
    setEstado(inicial(e()));
  };
  const sistema = () => {
    const desde = terminado(e(), estado()) ? inicial(e()) : estado();
    const s = alAzar(e(), desde, Math.random);
    setUltimo(undefined);
    setEstado(s);
    anotar(s);
  };

  return (
    <figure class="ic not-prose" aria-label={props.etiqueta}>
      <div class="ic-compartido">
        <span class="ic-rotulo">en memoria, compartido</span>
        <div class="ic-valores">
          <For each={variables()}>
            {(v) => (
              <span class="ic-valor" data-cambia={cambio(v) ? "" : undefined}>
                <code>{v}</code>
                <strong>{estado().valores[v]}</strong>
              </span>
            )}
          </For>
          <For each={candados()}>
            {(k) => (
              <span
                class="ic-candado"
                data-tomado={k.dueno !== undefined ? "" : undefined}
              >
                candado:{" "}
                {k.dueno === undefined
                  ? "libre"
                  : `lo tiene ${e().hilos[k.dueno]?.nombre}`}
              </span>
            )}
          </For>
        </div>
      </div>

      <div
        class="ic-hilos"
        ref={styled(() => ({ "--ic-columnas": String(e().hilos.length) }))}
      >
        <For each={e().hilos}>
          {(hilo, h) => {
            const pc = () => estado().pc[h()] ?? 0;
            const razon = () => bloqueo(e(), estado(), h());
            const locales = () => Object.entries(estado().locales[h()] ?? {});
            return (
              <section
                class="ic-hilo"
                data-ultimo={ultimo() === h() ? "" : undefined}
                data-espera={razon() && razon() !== "terminó" ? "" : undefined}
              >
                <header class="ic-cabeza">
                  <span class="ic-nombre">{hilo.nombre}</span>
                  <span class="ic-estado">
                    {razon() === "terminó"
                      ? "terminó"
                      : razon()
                        ? "espera"
                        : `paso ${pc() + 1} de ${hilo.pasos.length}`}
                  </span>
                </header>
                <ol class="ic-codigo">
                  <For each={hilo.pasos}>
                    {(p, i) => (
                      <li
                        data-hecho={i() < pc() ? "" : undefined}
                        data-actual={i() === pc() ? "" : undefined}
                      >
                        <code>
                          <For each={p.codigo.split(".")}>
                            {(trozo, k) => (
                              <>
                                {k() > 0 ? "." : ""}
                                {k() > 0 ? <wbr /> : null}
                                {trozo}
                              </>
                            )}
                          </For>
                        </code>
                      </li>
                    )}
                  </For>
                </ol>
                <p class="ic-locales">
                  <Show
                    when={locales().length > 0}
                    fallback={<span class="ic-nada">todavía no leyó nada</span>}
                  >
                    <For each={locales()}>
                      {([k, l]) => (
                        <code>
                          {k} = {l.valor}
                        </code>
                      )}
                    </For>
                  </Show>
                </p>
                <button
                  type="button"
                  class="ic-avanza focus-ring"
                  disabled={razon() !== undefined}
                  onClick={() => paso(h())}
                >
                  Avanza {hilo.nombre}
                </button>
                <Show when={razon() && razon() !== "terminó"}>
                  <p class="ic-razon">{razon()}</p>
                </Show>
              </section>
            );
          }}
        </For>
      </div>

      <div class="ic-controles">
        <button type="button" class="ic-boton focus-ring" onClick={sistema}>
          {terminado(e(), estado()) || estado().eventos.length === 0
            ? "Que el sistema elija el orden"
            : "Que el sistema elija el resto"}
        </button>
        <button
          type="button"
          class="ic-boton focus-ring"
          disabled={estado().eventos.length === 0}
          onClick={reiniciar}
        >
          Empezar de nuevo
        </button>
      </div>

      <Show
        when={estado().eventos.length > 0}
        fallback={
          <p class="ic-ayuda">
            Tú haces de sistema operativo: cada botón deja dar un paso a ese
            hilo. Prueba varios órdenes.
          </p>
        }
      >
        <ol class="ic-eventos">
          <For each={estado().eventos}>
            {(ev) => (
              <li data-pisa={ev.pisa ? "" : undefined} data-hilo={ev.hilo}>
                {ev.texto}
              </li>
            )}
          </For>
        </ol>
      </Show>

      <Show when={fallo()}>
        {(v) => (
          <figcaption
            class="ic-veredicto"
            data-bien={v().tipo === "bien" ? "" : undefined}
            role="status"
          >
            {v().texto}
          </figcaption>
        )}
      </Show>

      <Show when={finales().size > 0}>
        <p class="ic-finales">
          Finales que viste:{" "}
          {[...finales().entries()]
            .sort((a, b) => b[0] - a[0])
            .map(([v, n]) => `${v} (${n === 1 ? "una vez" : `${n} veces`})`)
            .join(" · ")}
        </p>
      </Show>
    </figure>
  );
}
