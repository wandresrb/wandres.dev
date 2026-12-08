/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect, onCleanup } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  leerDosPolinomios,
  leerPolinomio,
  modulo,
  trazarDividir,
  trazarInversa,
  trazarRed,
  verAjustado,
  verComplejo,
  type Complejo,
  type PasoDividir,
  type PasoRed,
} from "@lib/study/escenas/fft";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Celda, Ejes, Flecha, PiezaPolar, Rotulo } from "./fft-partes";

export type Capitulo = "dividir" | "plano" | "red" | "inversa";

const POLINOMIO: Record<Exclude<Capitulo, "inversa">, string> = {
  dividir: "1, 2, 3, 4",
  plano: "1, 2, 3, 4",
  red: "1, 2, 0, 0",
};

type Linea = { texto: string; fases?: readonly string[] };

const CODIGO_FFT: readonly Linea[] = [
  { texto: "función fft(a, w):" },
  { texto: "    n ← longitud(a)" },
  { texto: "    si n = 1:", fases: ["inicio"] },
  { texto: "        devolver a", fases: ["inicio"] },
  { texto: "    P ← fft(posiciones pares de a, w × w)" },
  { texto: "    I ← fft(posiciones impares de a, w × w)" },
  { texto: "    r ← array de n valores" },
  { texto: "    t ← 1" },
  { texto: "    para k desde 0 hasta n/2 − 1:" },
  {
    texto: "        r[k]       ← P[k] + t × I[k]",
    fases: ["gira", "mariposa"],
  },
  { texto: "        r[k + n/2] ← P[k] − t × I[k]", fases: ["mariposa"] },
  { texto: "        t ← t × w" },
  { texto: "    devolver r", fases: ["fin"] },
];

const CODIGO_INVERSA: readonly Linea[] = [
  ...CODIGO_FFT,
  { texto: "" },
  { texto: "# se llama con w = ω⁻¹" },
  { texto: "# y cada valor se divide entre n", fases: ["divide"] },
];

const CODIGO_DIVIDIR = [
  "A(x) = P(x²) + x · I(x²)",
  "",
  "función partir(a):",
  "    si longitud(a) = 1:",
  "        devolver a",
  "    partir(posiciones pares de a)",
  "    partir(posiciones impares de a)",
];

export default function EscenaMariposa(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Show when={c !== "dividir" && c} fallback={<Dividir />} keyed>
      {(capitulo) => <Transformada capitulo={capitulo} />}
    </Show>
  );
}

const ALTO_FILA = 56;
const ALTO_CAJA = 38;

function Dividir() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoDividir>(
    () => raiz,
    () => trazarDividir([1, 2, 3, 4]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().n;
  const hueco = () => (lienzo() < 420 ? 5 : 10);
  const huecos = () => hueco() * (n() - 1);
  const caja = () => Math.min(72, (lienzo() - 4 - (n() - 1) - huecos()) / n());
  const inicioX = () => (lienzo() - n() * (caja() + 1) - huecos()) / 2;
  const xDe = (pos: number, bloque: number) => {
    const bloques = n() / bloque;
    const x = inicioX() + pos * (caja() + 1);
    if (bloques === 1) return x + huecos() / 2;
    return x + Math.floor(pos / bloque) * (huecos() / (bloques - 1));
  };
  const yDe = (nivel: number) => 8 + nivel * ALTO_FILA;
  const niveles = () => Math.log2(n()) + 1;
  const alto = () => 8 + niveles() * ALTO_FILA;
  const bloqueDe = (nivel: number) => n() / 2 ** nivel;

  const filaActual = () => paso().ordenes.at(-1)!;
  const posDe = (k: number) => filaActual().indexOf(k);

  const enviar = (texto: string) => {
    const l = leerPolinomio(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarDividir(l.valores));
  };
  const lineas = () =>
    CODIGO_DIVIDIR.map((texto, k) => ({
      texto,
      activa: !r.espera() && k >= 3 && paso().nivel > 0,
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Coeficientes" valor={String(n())} />
        <Dato nombre="Tamaño de bloque" valor={String(paso().bloque)} activa />
      </div>

      <svg
        role="img"
        aria-label={`Coeficientes en bloques de ${paso().bloque}. Orden actual: ${filaActual()
          .map((k) => `a[${k}]`)
          .join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={paso().ordenes.slice(0, -1)}>
          {(orden, nivel) => (
            <For keyed={false} each={orden()}>
              {(k, pos) => (
                <g class="opacity-50">
                  <Celda
                    x={xDe(pos, bloqueDe(nivel))}
                    y={yDe(nivel)}
                    w={caja()}
                    h={ALTO_CAJA}
                    texto={String(paso().a[k()])}
                  />
                </g>
              )}
            </For>
          )}
        </For>
        <For keyed={false} each={paso().a}>
          {(v, k) => (
            <Vuelo
              x={() => xDe(posDe(k), bloqueDe(paso().nivel))}
              y={() => yDe(paso().nivel)}
            >
              <Celda
                x={0}
                y={0}
                w={caja()}
                h={ALTO_CAJA}
                texto={String(v())}
                foco={paso().nivel === 1 && k % 2 === 1}
              />
              <text
                x={caja() / 2}
                y={ALTO_CAJA + 13}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[11px]"
              >
                {`a[${k}]`}
              </text>
            </Vuelo>
          )}
        </For>
      </svg>

      <Show when={paso().comprobacion} keyed>
        {(c) => (
          <div class="escena-estacion flex flex-col gap-1 rounded-2xl px-4 py-2 font-mono text-sm">
            <span class="type-caption text-muted-foreground">
              Con x = {c.x} y −{c.x} basta un valor de P y uno de I, en{" "}
              {c.x * c.x}
            </span>
            <span>
              A({c.x}) = P({c.x * c.x}) + {c.x} · I({c.x * c.x}) = {c.p} + {c.x}{" "}
              · {c.i} = {c.mas}
            </span>
            <span>
              A(−{c.x}) = P({c.x * c.x}) − {c.x} · I({c.x * c.x}) = {c.p} −{" "}
              {c.x} · {c.i} = {c.menos}
            </span>
          </div>
        )}
      </Show>

      <CampoDatos
        etiqueta="Tus coeficientes, hasta 8, de −9 a 9"
        inicial="1, 2, 3, 4"
        accion="Partir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "8 coeficientes", texto: "3, 1, 4, 1, 5, 9, 2, 6" },
          { nombre: "3 coeficientes", texto: "1, 2, 3" },
        ]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const inicialRed = (c: Exclude<Capitulo, "dividir">): PasoRed[] => {
  if (c === "inversa") return trazarInversa([1, 2], [3, 4]);
  return c === "plano"
    ? trazarRed([1, 2, 3, 4], true)
    : trazarRed([1, 2, 0, 0]);
};

function Transformada(props: { capitulo: Exclude<Capitulo, "dividir"> }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoRed>(
    () => raiz,
    () => inicialRed(c),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;

  const enviar = (texto: string) => {
    if (c === "inversa") {
      const l = leerDosPolinomios(texto);
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazarInversa(l.a, l.b));
    }
    const l = leerPolinomio(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarRed(l.valores, c === "plano"));
  };
  const codigo = () => (c === "inversa" ? CODIGO_INVERSA : CODIGO_FFT);
  const lineas = () =>
    codigo().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const m = () => paso().actual;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={c === "plano"}
          fallback={
            <>
              <Dato
                nombre="Mariposas"
                valor={`${paso().hechas} de ${paso().total}`}
                activa={paso().fase === "mariposa"}
              />
              <Dato nombre="t" valor={m() ? verAjustado(m()!.t, 10) : "—"} />
              <Dato
                nombre="Productos punto por punto"
                valor={String(paso().directo)}
              />
            </>
          }
        >
          <Dato nombre="t" valor={m() ? verAjustado(m()!.t, 10) : "—"} />
          <Dato nombre="P" valor={m() ? verAjustado(m()!.p, 10) : "—"} />
          <Dato nombre="I" valor={m() ? verAjustado(m()!.i, 10) : "—"} />
          <Dato
            nombre="t × I"
            valor={m() ? verAjustado(m()!.ti, 10) : "—"}
            activa={paso().fase === "gira"}
          />
        </Show>
      </div>

      <Show when={c === "plano"} fallback={<Red paso={paso} lienzo={lienzo} />}>
        <Plano paso={paso} lienzo={lienzo} />
      </Show>

      <CampoDatos
        etiqueta={
          c === "inversa"
            ? "A y B, separados por punto y coma"
            : "Tus coeficientes, hasta 8, de −9 a 9"
        }
        inicial={c === "inversa" ? "1, 2; 3, 4" : POLINOMIO[c]}
        accion="Transformar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          c === "inversa"
            ? [
                { nombre: "Tres por tres", texto: "1, 2, 3; 4, 5, 6" },
                { nombre: "Con negativos", texto: "1, -1; 1, 1" },
              ]
            : [
                { nombre: "8 coeficientes", texto: "3, 1, 4, 1, 5, 9, 2, 6" },
                { nombre: "Otro de 4", texto: "3, 4, 0, 0" },
              ]
        }
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

function Red(props: { paso: () => PasoRed; lienzo: () => number }) {
  const paso = props.paso;
  const n = () => paso().n;
  const columnas = () => paso().columnas.length;
  const caja = () =>
    n() === 8
      ? Math.min(96, props.lienzo() * 0.2)
      : Math.min(112, props.lienzo() * 0.28);
  const pasoX = () => (props.lienzo() - caja()) / (columnas() - 1);
  const altoCaja = () => (n() === 8 ? 26 : 36);
  const fila = () => (n() === 8 ? 33 : 50);
  const CABEZA = 24;
  const alto = () => CABEZA + n() * fila();
  const xDe = (c: number) => c * pasoX();
  const yDe = (pos: number) => CABEZA + pos * fila();
  const caracteres = () => Math.floor((caja() - 6) / 6.7);

  const cables = createMemo(() => {
    const lista: { c: number; de: number; a: number }[] = [];
    for (let c = 1; c < columnas(); c += 1) {
      const m = 2 ** c;
      for (let base = 0; base < n(); base += m)
        for (let k = 0; k < m / 2; k += 1) {
          const [p, i] = [base + k, base + k + m / 2];
          for (const [de, a] of [
            [p, p],
            [p, i],
            [i, p],
            [i, i],
          ] as const)
            lista.push({ c, de, a });
        }
    }
    return lista;
  });
  const enActual = (l: { c: number; de: number; a: number }) => {
    const m = paso().actual;
    if (!m || paso().fase !== "mariposa") return false;
    if (l.c !== Math.log2(m.m)) return false;
    const [p, i] = [m.base + m.k, m.base + m.k + m.m / 2];
    return (l.de === p || l.de === i) && (l.a === p || l.a === i);
  };
  const salida = (c: number, pos: number) => {
    const m = paso().actual;
    if (!m || c !== Math.log2(m.m) || paso().fase !== "mariposa") return false;
    return pos === m.base + m.k || pos === m.base + m.k + m.m / 2;
  };
  const entrada = (c: number, pos: number) => {
    const m = paso().actual;
    if (!m || c !== Math.log2(m.m) - 1) return false;
    return pos === m.base + m.k || pos === m.base + m.k + m.m / 2;
  };
  const dividido = (c: number) =>
    paso().fase === "divide" && c === columnas() - 1;

  let chispa1: SVGCircleElement | undefined;
  let chispa2: SVGCircleElement | undefined;
  createEffect(
    () => paso(),
    (p) => {
      const m = p.actual;
      if (!chispa1 || !chispa2) return;
      gsap.killTweensOf([chispa1, chispa2]);
      gsap.set([chispa1, chispa2], { opacity: 0 });
      if (!m || p.fase !== "mariposa" || reducido()) return;
      const c = Math.log2(m.m);
      const de = xDe(c - 1) + caja();
      const y = (pos: number) => yDe(pos) + altoCaja() / 2;
      const [yp, yi] = [y(m.base + m.k), y(m.base + m.k + m.m / 2)];
      const vuelo = (el: SVGCircleElement, y0: number, y1: number) =>
        gsap.fromTo(
          el,
          { attr: { cx: de, cy: y0 }, opacity: 1 },
          {
            attr: { cx: xDe(c), cy: y1 },
            opacity: 0,
            duration: 0.6,
            ease: "power1.in",
          },
        );
      vuelo(chispa1, yp, yi);
      vuelo(chispa2, yi, yp);
    },
  );
  onCleanup(() => {
    if (chispa1 && chispa2) gsap.killTweensOf([chispa1, chispa2]);
  });

  return (
    <svg
      role="img"
      aria-label={`Red de la transformada con ${n()} valores. ${paso().hechas} de ${paso().total} mariposas hechas.`}
      viewBox={`0 0 ${props.lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={Array.from({ length: columnas() }, (_, c) => c)}>
        {(c) => (
          <Rotulo
            x={xDe(c) + caja() / 2}
            y={14}
            texto={c === 0 ? "entrada" : `de ${2 ** c}`}
          />
        )}
      </For>
      <For each={cables()}>
        {(l) => (
          <line
            x1={xDe(l.c - 1) + caja()}
            y1={yDe(l.de) + altoCaja() / 2}
            x2={xDe(l.c)}
            y2={yDe(l.a) + altoCaja() / 2}
            stroke-width={enActual(l) ? 2.5 : 1}
            class={enActual(l) ? "stroke-gold" : "stroke-border"}
          />
        )}
      </For>
      <For keyed={false} each={paso().columnas}>
        {(col, c) => (
          <For keyed={false} each={col()}>
            {(z, pos) => (
              <Celda
                x={xDe(c)}
                y={yDe(pos)}
                w={caja()}
                h={altoCaja()}
                chico
                texto={z() ? verAjustado(z()!, caracteres()) : ""}
                foco={salida(c, pos) || dividido(c)}
                elegible={entrada(c, pos)}
              />
            )}
          </For>
        )}
      </For>
      <circle ref={chispa1} r="5" opacity="0" class="fill-gold" />
      <circle ref={chispa2} r="5" opacity="0" class="fill-gold" />
    </svg>
  );
}

const ALTO_PLANO = 300;

const giros = (z: Complejo) => Math.atan2(z.im, z.re) / (2 * Math.PI);

function Plano(props: { paso: () => PasoRed; lienzo: () => number }) {
  const paso = props.paso;
  const m = () => paso().actual;
  const cx = () => props.lienzo() / 2;
  const cy = () => ALTO_PLANO / 2;
  const unidad = () => {
    const a = m();
    if (!a) return 1;
    const mayor = Math.max(...[a.p, a.i, a.ti, a.suma, a.resta].map(modulo), 1);
    return Math.min(props.lienzo() / 2 - 44, ALTO_PLANO / 2 - 26) / mayor;
  };
  const px = (z: Complejo) => cx() + z.re * unidad();
  const py = (z: Complejo) => cy() - z.im * unidad();
  const girando = () => paso().fase === "gira";
  const cruza = () => paso().fase === "mariposa" && m() !== undefined;
  const pegado = (a: Complejo, b: Complejo) =>
    Math.hypot(a.re - b.re, a.im - b.im) * unidad() < 22;
  const rotulo = (z: Complejo, dx: number, dy: number) => ({
    x: Math.max(30, Math.min(props.lienzo() - 30, px(z) + dx)),
    y: Math.max(14, Math.min(ALTO_PLANO - 6, py(z) + dy)),
  });
  const sentido = () => {
    const a = m()!;
    const largo = modulo(a.ti) || 1;
    return { x: a.ti.re / largo, y: -a.ti.im / largo };
  };
  const enLinea = (signo: number) => ({
    dx: signo * sentido().x * 24,
    dy: signo * sentido().y * 18 + 4,
  });

  return (
    <svg
      role="img"
      aria-label={
        m()
          ? `Mariposa en el plano. P vale ${verComplejo(m()!.p)}, t por I vale ${verComplejo(m()!.ti)}, y salen ${verComplejo(m()!.suma)} y ${verComplejo(m()!.resta)}.`
          : "Plano complejo vacío."
      }
      viewBox={`0 0 ${props.lienzo()} ${ALTO_PLANO}`}
      class="h-auto w-full text-foreground"
    >
      <Ejes ancho={props.lienzo()} alto={ALTO_PLANO} cx={cx()} cy={cy()} />
      <Show when={m()} keyed>
        {(a) => (
          <>
            <Show when={girando()}>
              <circle
                cx={cx()}
                cy={cy()}
                r={modulo(a.i) * unidad()}
                fill="none"
                stroke-dasharray="4 4"
                class="stroke-muted-foreground"
              />
              <circle cx={px(a.i)} cy={py(a.i)} r="6" class="fill-foreground" />
              <Show when={!pegado(a.i, a.ti)}>
                <Rotulo
                  x={rotulo(a.i, 0, -12).x}
                  y={rotulo(a.i, 0, -12).y}
                  texto="I"
                />
              </Show>
            </Show>
            <Show when={cruza()}>
              <Flecha
                x1={px(a.p)}
                y1={py(a.p)}
                x2={px(a.suma)}
                y2={py(a.suma)}
                tono="gold"
              />
              <Flecha
                x1={px(a.p)}
                y1={py(a.p)}
                x2={px(a.resta)}
                y2={py(a.resta)}
                tono="gold"
              />
              <circle cx={px(a.p)} cy={py(a.p)} r="6" class="fill-foreground" />
              <Show
                when={!pegado(a.suma, a.p)}
                fallback={
                  <Rotulo
                    x={rotulo(a.p, 0, -14).x}
                    y={rotulo(a.p, 0, -14).y}
                    texto="P, sin mover"
                  />
                }
              >
                <Rotulo
                  x={rotulo(a.p, -sentido().y * 18, sentido().x * 18 + 4).x}
                  y={rotulo(a.p, -sentido().y * 18, sentido().x * 18 + 4).y}
                  texto="P"
                />
                <Rotulo
                  x={rotulo(a.suma, enLinea(1).dx, enLinea(1).dy).x}
                  y={rotulo(a.suma, enLinea(1).dx, enLinea(1).dy).y}
                  texto="P + tI"
                />
                <Rotulo
                  x={rotulo(a.resta, enLinea(-1).dx, enLinea(-1).dy).x}
                  y={rotulo(a.resta, enLinea(-1).dx, enLinea(-1).dy).y}
                  texto="P − tI"
                />
              </Show>
            </Show>
          </>
        )}
      </Show>
      <Show when={girando() && m()}>
        <PiezaPolar
          cx={cx()}
          cy={cy()}
          giros={giros(m()!.i) + giros(m()!.t)}
          radio={modulo(m()!.ti) * unidad()}
          desde={{ giros: giros(m()!.i), radio: modulo(m()!.i) * unidad() }}
          radial
        >
          <circle r="8" class="fill-gold" />
          <text
            y={-14}
            text-anchor="middle"
            class="fill-current font-mono text-[13px] font-semibold"
          >
            {`t × I`}
          </text>
        </PiezaPolar>
      </Show>
    </svg>
  );
}
