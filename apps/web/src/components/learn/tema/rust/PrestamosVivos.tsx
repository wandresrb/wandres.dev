/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  choque,
  lugares,
  mover,
  vidas,
  type Linea,
  type Modo,
  type Vida,
} from "@lib/study/escenas/rust-prestamos";
import "./prestamos-vivos.css";

type Trozo = { t: string; c?: string };

function marcar(l: Linea): Trozo[] {
  const marcas = [
    ...(l.presta ?? []).map((p) => ({
      texto: p.texto,
      c: `pv-presta pv-${p.modo}`,
    })),
    ...(l.usa ?? []).map((u) => ({ texto: u.texto, c: "pv-usa" })),
    ...(l.dueno ? [{ texto: l.dueno.texto, c: "pv-dueno" }] : []),
  ];
  const puestos: { desde: number; hasta: number; c: string }[] = [];
  for (const m of marcas) {
    let desde = l.codigo.indexOf(m.texto);
    while (
      desde >= 0 &&
      puestos.some((p) => desde < p.hasta && desde + m.texto.length > p.desde)
    )
      desde = l.codigo.indexOf(m.texto, desde + 1);
    if (desde >= 0)
      puestos.push({ desde, hasta: desde + m.texto.length, c: m.c });
  }
  puestos.sort((a, b) => a.desde - b.desde);
  const out: Trozo[] = [];
  let i = 0;
  for (const p of puestos) {
    if (p.desde > i) out.push({ t: l.codigo.slice(i, p.desde) });
    out.push({ t: l.codigo.slice(p.desde, p.hasta), c: p.c });
    i = p.hasta;
  }
  if (i < l.codigo.length) out.push({ t: l.codigo.slice(i) });
  return out;
}

const nombreModo: Record<Modo, string> = { lee: "&", escribe: "&mut" };

export default function PrestamosVivos(props: {
  lineas: Linea[];
  desde?: number;
  titulo?: string;
  dueno?: string;
}) {
  const [orden, setOrden] = createSignal(props.lineas);
  const base = () => props.desde ?? 1;
  const dueno = () => props.dueno ?? "s";
  const refs = createMemo(() => [
    ...new Set(vidas(props.lineas).map((v) => v.ref)),
  ]);
  const todas = createMemo(() => vidas(orden()));
  const resultado = createMemo(() => choque(orden()));
  const movil = () => orden().findIndex((l) => l.movible);
  const posibles = createMemo(() =>
    movil() >= 0 ? lugares(orden(), movil()) : [],
  );
  const puedeSubir = () => posibles().includes(movil() - 1);
  const puedeBajar = () => posibles().includes(movil() + 1);
  const correr = (d: number) => {
    const i = movil();
    setOrden(mover(orden(), i, i + d));
  };
  const vidaEn = (ref: string, i: number): Vida | undefined =>
    todas().find((v) => v.ref === ref && v.desde <= i && v.hasta >= i);
  const n = (i: number) => base() + i;

  const escribe = () =>
    orden().some(
      (l) =>
        l.dueno?.modo === "escribe" ||
        l.presta?.some((p) => p.modo === "escribe"),
    );
  const C = (t: string) => <code>{t}</code>;
  const veredicto = createMemo(() => {
    const c = resultado();
    if (c)
      return {
        bien: false,
        titulo: `No compila: ${c.codigo}`,
        texto: (
          <>
            En la línea {n(c.linea)}, {C(c.texto)} quiere{" "}
            {c.modo === "lee" ? "leer" : "escribir en"} {C(dueno())}, pero{" "}
            {C(c.con.ref)} la sigue usando para{" "}
            {c.con.modo === "lee" ? "leer" : "escribir"} hasta la línea{" "}
            {n(c.con.hasta)}.
          </>
        ),
      };
    return {
      bien: true,
      titulo: "Compila",
      texto: (
        <>
          <For each={todas()}>
            {(v, k) => (
              <>
                {k() > 0 ? "; " : ""}
                {C(v.ref)} presta {C(dueno())}{" "}
                {v.desde === v.hasta
                  ? `solo en la línea ${n(v.desde)}`
                  : `de la línea ${n(v.desde)} a la ${n(v.hasta)}`}
              </>
            )}
          </For>
          .{" "}
          {escribe()
            ? "Cuando algo escribe, no hay otro préstamo vivo."
            : "Todos solo leen."}
        </>
      ),
    };
  });

  return (
    <figure class="pv not-prose">
      <div class="wandres-code-block pv-bloque">
        <div class="wandres-code-caption pv-cabeza">
          <span class="wandres-code-name">{props.titulo ?? "src/main.rs"}</span>
          <span class="pv-leyenda" aria-hidden="true">
            <span class="pv-muestra pv-lee" /> &amp; lee
            <span class="pv-muestra pv-escribe" /> &amp;mut escribe
          </span>
        </div>
        <div class="pv-filas" role="list">
          <div class="pv-fila pv-titulos" aria-hidden="true">
            <span class="pv-n" />
            <span class="pv-barras">
              <For each={refs()}>{(r) => <span class="pv-ref">{r}</span>}</For>
            </span>
            <span />
          </div>
          <For each={orden()}>
            {(l, i) => {
              const choca = () => resultado()?.linea === i();
              return (
                <div
                  class="pv-fila"
                  role="listitem"
                  data-choque={choca() ? "" : undefined}
                  data-movible={l.movible ? "" : undefined}
                >
                  <span class="pv-n">{n(i())}</span>
                  <span class="pv-barras" aria-hidden="true">
                    <For each={refs()}>
                      {(r) => {
                        const v = () => vidaEn(r, i());
                        return (
                          <span
                            class="pv-celda"
                            data-modo={v()?.modo}
                            data-inicio={v()?.desde === i() ? "" : undefined}
                            data-fin={v()?.hasta === i() ? "" : undefined}
                            data-choca={
                              choca() && resultado()?.con.ref === r
                                ? ""
                                : undefined
                            }
                          >
                            <Show when={v()}>
                              <span class="pv-barra" />
                            </Show>
                          </span>
                        );
                      }}
                    </For>
                  </span>
                  <code class="pv-codigo">
                    <For each={marcar(l)}>
                      {(t) => (t.c ? <span class={t.c}>{t.t}</span> : t.t)}
                    </For>
                  </code>
                  <Show when={l.movible}>
                    <span class="pv-mover">
                      <button
                        type="button"
                        class="pv-boton focus-ring"
                        disabled={!puedeSubir()}
                        aria-label={`Subir la línea ${l.codigo}`}
                        onClick={() => correr(-1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        class="pv-boton focus-ring"
                        disabled={!puedeBajar()}
                        aria-label={`Bajar la línea ${l.codigo}`}
                        onClick={() => correr(1)}
                      >
                        ↓
                      </button>
                    </span>
                  </Show>
                </div>
              );
            }}
          </For>
        </div>
      </div>
      <figcaption
        class="pv-veredicto"
        data-bien={veredicto().bien ? "" : undefined}
        role="status"
      >
        <span class="pv-sello">{veredicto().titulo}</span>
        <span>{veredicto().texto}</span>
      </figcaption>
      <Show when={movil() >= 0}>
        <p class="pv-ayuda">
          Mueve con las flechas la línea marcada y mira cómo cambia la barra de{" "}
          {todas().find((v) =>
            orden()[movil()]?.usa?.some((u) => u.ref === v.ref),
          )?.ref ?? "su préstamo"}
          .
        </p>
      </Show>
      <span class="sr-only">
        {todas()
          .map(
            (v) =>
              `${v.ref}: préstamo ${nombreModo[v.modo]} de la línea ${n(v.desde)} a la ${n(v.hasta)}`,
          )
          .join(". ")}
      </span>
    </figure>
  );
}
