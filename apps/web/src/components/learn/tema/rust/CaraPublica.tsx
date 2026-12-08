/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  claveReexporte,
  resolver,
  revisarLib,
  type ModuloDef,
  type Publicos,
  type Reexporte,
} from "@lib/study/escenas/rust-visibilidad";
import "./CaraPublica.css";

export default function CaraPublica(props: {
  crate: string;
  modulos: ModuloDef[];
  reexportes: Reexporte[];
  usos: string[];
}) {
  const [publicos, setPublicos] = createSignal<Publicos>({});
  const alternar = (clave: string) =>
    setPublicos((p) => ({ ...p, [clave]: !p[clave] }));
  const lib = createMemo(() =>
    revisarLib(props.modulos, props.reexportes, publicos()),
  );
  const falloDeLib = () => {
    const v = lib();
    return v.ok ? undefined : v;
  };
  const veredictos = createMemo(() =>
    props.usos.map((camino) => ({
      camino,
      v: resolver(
        props.crate,
        props.modulos,
        props.reexportes,
        publicos(),
        camino,
      ),
    })),
  );
  const compilan = () => veredictos().filter((x) => x.v.ok).length;

  const Pub = (p: { clave: string; que: string }) => (
    <button
      type="button"
      class="cp-pub focus-ring"
      aria-pressed={publicos()[p.clave] ? "true" : "false"}
      aria-label={`pub en ${p.que}`}
      onClick={() => alternar(p.clave)}
    >
      pub
    </button>
  );

  return (
    <figure class="cp not-prose">
      <div class="cp-paneles">
        <div class="wandres-code-block cp-bloque">
          <div class="wandres-code-caption">
            <span class="wandres-code-name">src/lib.rs</span>
            <span class="cp-quien">crate {props.crate}</span>
          </div>
          <div class="cp-codigo" data-falla={lib().ok ? undefined : ""}>
            <For each={props.modulos}>
              {(m) => (
                <div class="cp-modulo">
                  <div class="cp-linea">
                    <Pub clave={m.nombre} que={`el módulo ${m.nombre}`} />
                    <span>
                      <span class="cp-kw">mod</span> {m.nombre} {"{"}
                    </span>
                  </div>
                  <For each={m.items}>
                    {(i) => (
                      <div class="cp-linea cp-dentro">
                        <Pub
                          clave={`${m.nombre}::${i.nombre}`}
                          que={`${i.tipo === "fn" ? "la función" : "el struct"} ${i.nombre}`}
                        />
                        <span>
                          <span class="cp-kw">{i.tipo}</span> {i.firma}
                        </span>
                      </div>
                    )}
                  </For>
                  <div class="cp-linea">
                    <span class="cp-hueco" />
                    <span>{"}"}</span>
                  </div>
                </div>
              )}
            </For>
            <For each={props.reexportes}>
              {(r) => (
                <button
                  type="button"
                  class="cp-reexporte focus-ring"
                  aria-pressed={
                    publicos()[claveReexporte(r)] ? "true" : "false"
                  }
                  aria-label={`Escribir pub use ${r.modulo}::${r.item}`}
                  onClick={() => alternar(claveReexporte(r))}
                >
                  <span class="cp-kw">pub use</span> {r.modulo}::{r.item};
                </button>
              )}
            </For>
          </div>
          <Show when={falloDeLib()}>
            {(v) => (
              <p class="cp-error-lib" role="status">
                <code>
                  error[{v().codigo}]: {v().mensaje}
                </code>
                <span>
                  Ahora no compila ni el propio crate: la raíz no ve lo que es
                  privado dentro de un módulo, así que no lo puede reexportar.
                </span>
              </p>
            )}
          </Show>
        </div>
        <div class="wandres-code-block cp-bloque">
          <div class="wandres-code-caption">
            <span class="wandres-code-name">src/main.rs</span>
            <span class="cp-quien">otro crate</span>
          </div>
          <ul class="cp-usos" aria-live="polite">
            <For each={veredictos()}>
              {(x) => (
                <li class="cp-uso" data-ok={x.v.ok ? "" : undefined}>
                  <span class="cp-marca" aria-hidden="true">
                    {x.v.ok ? "✓" : "✗"}
                  </span>
                  <code class="cp-uso-codigo">
                    <span class="cp-kw">use</span> {x.camino};
                  </code>
                  <span class="cp-uso-estado">
                    {x.v.ok
                      ? "compila"
                      : x.v.enLib
                        ? "no se revisa: la biblioteca no compila"
                        : `error[${x.v.codigo}]: ${x.v.mensaje}`}
                  </span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
      <figcaption class="cp-pie">
        <span>
          Toca cada <code>pub</code> para abrir o cerrar esa puerta, y cada{" "}
          <code>pub use</code> para escribirlo o borrarlo.
        </span>
        <span class="cp-cuenta">
          Compilan {compilan()} de {props.usos.length}
        </span>
        <button
          type="button"
          class="cp-reiniciar focus-ring"
          onClick={() => setPublicos({})}
        >
          Todo privado otra vez
        </button>
      </figcaption>
    </figure>
  );
}
