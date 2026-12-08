/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  candidatas,
  escribirUsize,
  especificacion,
  iguales,
  leerUsize,
  type Salida,
} from "@lib/study/escenas/rust-paginas";
import "./AtraparCandidatas.css";

type Caso = { total: bigint; porPagina: bigint };

const letra = (i: number) => String.fromCharCode(65 + i);

const escribir = (s: Salida) =>
  "panic" in s ? `panic: ${s.panic}` : s.valor.toString();

const llamada = (c: Caso) =>
  `paginas(${escribirUsize(c.total)}, ${escribirUsize(c.porPagina)})`;

function lineaDe(c: Caso) {
  const esperado = especificacion(c.total, c.porPagina);
  if ("panic" in esperado) return `#[should_panic] ${llamada(c)};`;
  return `assert_eq!(${llamada(c)}, ${escribir(esperado)});`;
}

export default function AtraparCandidatas(props: {
  total: string;
  porPagina: string;
}) {
  const [total, setTotal] = createSignal(props.total);
  const [porPagina, setPorPagina] = createSignal(props.porPagina);
  const [suite, setSuite] = createSignal<Caso[]>([]);

  const caso = createMemo<Caso | undefined>(() => {
    const t = leerUsize(total());
    const p = leerUsize(porPagina());
    return t === undefined || p === undefined
      ? undefined
      : { total: t, porPagina: p };
  });

  const yaEsta = () => {
    const c = caso();
    return (
      !!c &&
      suite().some((x) => x.total === c.total && x.porPagina === c.porPagina)
    );
  };

  const agregar = () => {
    const c = caso();
    if (c && !yaEsta()) setSuite((s) => [...s, c]);
  };

  const atrapadaPor = (i: number) =>
    suite().find(
      (c) =>
        !iguales(
          candidatas[i]!.calcular(c.total, c.porPagina),
          especificacion(c.total, c.porPagina),
        ),
    );

  const atrapadas = () =>
    candidatas.filter((_, i) => atrapadaPor(i) !== undefined).length;

  return (
    <figure class="ac not-prose">
      <div class="ac-firma">
        <code>fn paginas(total: usize, por_pagina: usize) -&gt; usize</code>
        <span>
          Cuatro candidatas con esta firma. Las cuatro compilan. Ninguna cumple
          la especificación.
        </span>
      </div>

      <div class="ac-entrada">
        <label class="ac-campo">
          <span class="ac-rotulo">total</span>
          <input
            type="text"
            inputmode="numeric"
            value={total()}
            onInput={(e) => setTotal(e.currentTarget.value)}
            spellcheck="false"
            autocomplete="off"
            class="ac-numero focus-ring"
            aria-invalid={leerUsize(total()) === undefined ? "true" : "false"}
          />
        </label>
        <button
          type="button"
          class="ac-max focus-ring"
          onClick={() => setTotal("usize::MAX")}
        >
          usize::MAX
        </button>
        <label class="ac-campo">
          <span class="ac-rotulo">por_pagina</span>
          <input
            type="text"
            inputmode="numeric"
            value={porPagina()}
            onInput={(e) => setPorPagina(e.currentTarget.value)}
            spellcheck="false"
            autocomplete="off"
            class="ac-numero focus-ring"
            aria-invalid={
              leerUsize(porPagina()) === undefined ? "true" : "false"
            }
          />
        </label>
      </div>

      <Show
        when={caso()}
        fallback={
          <p class="ac-aviso">
            Escribe dos números enteros de 0 a usize::MAX
            (18446744073709551615).
          </p>
        }
      >
        {(c) => (
          <div class="ac-esperado">
            <Show
              when={!("panic" in especificacion(c().total, c().porPagina))}
              fallback={
                <span>
                  Con <code>por_pagina</code> en 0 no hay respuesta: dividir
                  entre 0 hace panic, también en la versión correcta.
                </span>
              }
            >
              <span>
                Según la especificación, <code>{llamada(c())}</code> da{" "}
                <strong>
                  {escribir(especificacion(c().total, c().porPagina))}
                </strong>
                .
              </span>
            </Show>
            <button
              type="button"
              class="ac-agregar focus-ring"
              disabled={yaEsta()}
              onClick={agregar}
            >
              {yaEsta() ? "Ya está en la suite" : "Agregar este test"}
            </button>
          </div>
        )}
      </Show>

      <ol class="ac-candidatas">
        <For each={candidatas}>
          {(cand, i) => {
            const ahora = () => {
              const c = caso();
              return c ? cand.calcular(c.total, c.porPagina) : undefined;
            };
            const distinta = () => {
              const c = caso();
              const a = ahora();
              return (
                !!c && !!a && !iguales(a, especificacion(c.total, c.porPagina))
              );
            };
            return (
              <li
                class="ac-candidata"
                data-atrapada={atrapadaPor(i()) ? "" : undefined}
              >
                <div class="ac-cabeza">
                  <span class="ac-nombre">Candidata {letra(i())}</span>
                  <span class="ac-estado">
                    {atrapadaPor(i()) ? "atrapada" : "sigue viva"}
                  </span>
                </div>
                <pre class="ac-cuerpo">
                  <code>{cand.cuerpo}</code>
                </pre>
                <Show when={ahora()}>
                  {(a) => (
                    <p
                      class="ac-ahora"
                      data-distinta={distinta() ? "" : undefined}
                    >
                      <Show
                        when={"panic" in a()}
                        fallback={
                          <>
                            Con estos números da <code>{escribir(a())}</code>
                          </>
                        }
                      >
                        Con estos números hace panic:{" "}
                        <code>{escribir(a()).replace("panic: ", "")}</code>
                      </Show>
                    </p>
                  )}
                </Show>
                <Show when={atrapadaPor(i())}>
                  {(c) => (
                    <p class="ac-por">
                      La atrapa <code>{llamada(c())}</code>
                    </p>
                  )}
                </Show>
              </li>
            );
          }}
        </For>
      </ol>

      <div class="wandres-code-block ac-suite">
        <div class="wandres-code-caption">
          <span class="wandres-code-name">tu suite</span>
          <span class="ac-cuenta" aria-live="polite">
            atrapa {atrapadas()} de {candidatas.length}
          </span>
        </div>
        <ol class="ac-lineas">
          <li class="ac-linea ac-inutil">
            <code>assert!(paginas(10, 3) &gt;= 0);</code>
            <span>no atrapa a ninguna: un usize nunca es negativo</span>
          </li>
          <For each={suite()}>
            {(c) => (
              <li class="ac-linea">
                <code>{lineaDe(c)}</code>
                <button
                  type="button"
                  class="ac-quitar focus-ring"
                  aria-label={`Quitar ${lineaDe(c)}`}
                  onClick={() => setSuite((s) => s.filter((x) => x !== c))}
                >
                  quitar
                </button>
              </li>
            )}
          </For>
        </ol>
      </div>
    </figure>
  );
}
