/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { miles } from "@lib/study/escenas/bfs";
import {
  aceptarTamano,
  cuentaDeUnMillon,
  leerDosPolinomios,
  leerNumerosEnteros,
  trazarColegio,
  trazarCosto,
  trazarEnteros,
  verPolinomio,
  type PasoCosto,
  type PasoCuadricula,
} from "@lib/study/escenas/fft";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { Celda, Rotulo } from "./fft-partes";

export type Capitulo = "colegio" | "enteros" | "costo";

type Linea = { texto: string; fases?: readonly string[] };

const CODIGO: readonly Linea[] = [
  { texto: "función multiplicar(a, b):" },
  {
    texto: "    r ← array de longitud(a) + longitud(b) − 1 ceros",
    fases: ["inicio"],
  },
  { texto: "    para i desde 0 hasta longitud(a) − 1:" },
  { texto: "        para j desde 0 hasta longitud(b) − 1:" },
  { texto: "            r[i + j] ← r[i + j] + a[i] × b[j]", fases: ["celda"] },
  { texto: "    devolver r", fases: ["fin"] },
];

const CODIGO_ENTEROS: readonly Linea[] = [
  ...CODIGO.slice(0, -1),
  { texto: "    lleva ← 0" },
  { texto: "    para k desde 0 hasta longitud(r) − 1:" },
  { texto: "        total ← r[k] + lleva", fases: ["acarrea"] },
  { texto: "        r[k] ← total mod 10", fases: ["acarrea"] },
  { texto: "        lleva ← ⌊total / 10⌋", fases: ["acarrea"] },
  { texto: "    devolver r", fases: ["fin"] },
];

const CODIGO_COSTO = [
  "para n en 2, 4, 8…:",
  "    d ← operaciones de multiplicar(a, b)",
  "    f ← operaciones de fft(a) + fft(b)",
  "    f ← f + productos + fft inversa + división",
  "# a y b: n coeficientes al azar",
  "# una operación: una suma o un producto de reales",
];

export default function EscenaCuadricula(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Show when={c !== "costo" && c} fallback={<Costo />} keyed>
      {(capitulo) => <Cuadricula capitulo={capitulo} />}
    </Show>
  );
}

const IZQUIERDA = 44;
const CABEZA = 28;
const SEPARA = 38;
const ALTO_R = 38;

function Cuadricula(props: { capitulo: "colegio" | "enteros" }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let chispa: SVGTextElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCuadricula>(
    () => raiz,
    () =>
      c === "colegio" ? trazarColegio([1, 2], [3, 4]) : trazarEnteros(1234, 56),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const filas = () => paso().a.length;
  const cols = () => paso().b.length;
  const largo = () => paso().r.length;
  const celda = () => Math.min(58, (lienzo() - IZQUIERDA - 2) / cols());
  const altoCelda = () => Math.min(44, celda());
  const x0 = () => IZQUIERDA + (lienzo() - IZQUIERDA - celda() * cols()) / 2;
  const xDe = (j: number) => x0() + j * celda();
  const yDe = (i: number) => CABEZA + i * altoCelda();
  const yR = () => CABEZA + filas() * altoCelda() + SEPARA;
  const cajaR = () => Math.min(58, (lienzo() - IZQUIERDA - 2) / largo());
  const xR0 = () => IZQUIERDA + (lienzo() - IZQUIERDA - cajaR() * largo()) / 2;
  const alto = () => yR() + ALTO_R + 20;
  const diagonal = () => {
    const p = paso();
    if (p.fase === "celda") return p.i! + p.j!;
    if (p.fase === "acarrea") return p.caja!;
    return undefined;
  };

  createEffect(
    () => {
      const p = paso();
      if (p.fase !== "celda") return { p };
      const [i, j] = [p.i!, p.j!];
      return {
        p,
        from: { x: xDe(j) + celda() / 2, y: yDe(i) + altoCelda() / 2 },
        to: { x: xR0() + (i + j + 0.5) * cajaR(), y: yR() + ALTO_R / 2 },
      };
    },
    (next, prev) => {
      if (next.p === prev?.p) return;
      const { p, from, to } = next;
      if (!chispa) return;
      gsap.killTweensOf(chispa);
      gsap.set(chispa, { opacity: 0 });
      if (!from || !to || reducido()) return;
      const [i, j] = [p.i!, p.j!];
      chispa.textContent = String(p.a[i]! * p.b[j]!);
      gsap.fromTo(
        chispa,
        {
          x: from.x,
          y: from.y,
          opacity: 1,
        },
        {
          x: to.x,
          y: to.y,
          opacity: 0.2,
          duration: 0.6,
          ease: "power2.inOut",
        },
      );
    },
  );
  onSettled(() => {
    return () => {
      if (chispa) gsap.killTweensOf(chispa);
    };
  });

  const enviar = (texto: string) => {
    if (c === "enteros") {
      const l = leerNumerosEnteros(texto);
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazarEnteros(l.valores[0]!, l.valores[1]!));
    }
    const l = leerDosPolinomios(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarColegio(l.a, l.b));
  };
  const codigo = () => (c === "enteros" ? CODIGO_ENTEROS : CODIGO);
  const lineas = () =>
    codigo().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const valorDeCaja = (k: number) => {
    const p = paso();
    return String(p.digitos?.[k] ?? p.r[k]);
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Productos"
          valor={`${paso().hechas} de ${filas() * cols()}`}
          activa={paso().fase === "celda"}
        />
        <Show
          when={c === "enteros"}
          fallback={
            <Dato
              nombre="Casilla de r"
              valor={diagonal() === undefined ? "—" : `r[${diagonal()}]`}
            />
          }
        >
          <Dato nombre="Se llevan" valor={String(paso().lleva ?? 0)} />
          <Dato
            nombre="Resultado"
            valor={paso().resultado ?? "—"}
            activa={Boolean(paso().resultado)}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Cuadrícula de ${filas()} por ${cols()} productos, ${paso().hechas} hechos. r vale ${paso().r.join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={paso().b}>
          {(v, j) => (
            <Rotulo
              x={xDe(j) + celda() / 2}
              y={18}
              texto={String(v()).replace("-", "−")}
            />
          )}
        </For>
        <For keyed={false} each={paso().a}>
          {(v, i) => (
            <>
              <Rotulo
                x={x0() - 10}
                y={yDe(i) + altoCelda() / 2 + 4}
                texto={String(v()).replace("-", "−")}
                ancla="end"
              />
              <For keyed={false} each={paso().b}>
                {(w, j) => {
                  const hecha = () => i * cols() + j < paso().hechas;
                  return (
                    <Celda
                      x={xDe(j) + 2}
                      y={yDe(i) + 2}
                      w={celda() - 4}
                      h={altoCelda() - 4}
                      texto={hecha() ? String(v() * w()).replace("-", "−") : ""}
                      foco={paso().i === i && paso().j === j}
                      elegible={diagonal() === i + j}
                    />
                  );
                }}
              </For>
            </>
          )}
        </For>
        <Rotulo
          x={xR0() - 10}
          y={yR() + ALTO_R / 2 + 4}
          texto="r"
          ancla="end"
        />
        <For keyed={false} each={paso().r}>
          {(_, k) => (
            <>
              <Celda
                x={xR0() + k * cajaR() + 2}
                y={yR()}
                w={cajaR() - 4}
                h={ALTO_R}
                texto={valorDeCaja(k).replace("-", "−")}
                foco={diagonal() === k}
                chico={cajaR() < 40}
              />
              <Rotulo
                x={xR0() + (k + 0.5) * cajaR()}
                y={yR() + ALTO_R + 15}
                texto={String(k)}
              />
            </>
          )}
        </For>
        <text
          ref={chispa}
          opacity="0"
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-gold font-mono text-[18px] font-semibold"
        />
      </svg>

      <p class="m-0 font-mono type-caption text-muted-foreground">
        <Show
          when={c === "colegio"}
          fallback={
            <>
              Las cifras van al revés: a[0] son las unidades, a[1] las decenas.
            </>
          }
        >
          ({verPolinomio(paso().a)}) × ({verPolinomio(paso().b)})
          {paso().fase === "fin" ? ` = ${verPolinomio(paso().r)}` : ""}
        </Show>
      </p>

      <CampoDatos
        etiqueta={
          c === "enteros"
            ? "Dos enteros, de 1 a 9999"
            : "A y B, separados por punto y coma, hasta 5 coeficientes de −9 a 9"
        }
        inicial={c === "enteros" ? "1234, 56" : "1, 2; 3, 4"}
        accion="Multiplicar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          c === "enteros"
            ? [
                { nombre: "99 × 99", texto: "99, 99" },
                { nombre: "9999 × 9999", texto: "9999, 9999" },
              ]
            : [
                { nombre: "3 por 3", texto: "1, 2, 3; 4, 5, 6" },
                { nombre: "Todo unos", texto: "1, 1, 1, 1; 1, 1, 1, 1" },
                { nombre: "Con negativos", texto: "1, -1; 1, 1" },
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

const ALTO_AREA = 132;

function Costo() {
  let raiz: HTMLDivElement | undefined;
  let lienzoGrafica: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const r = usarPasos<PasoCosto>(
    () => raiz,
    () => trazarCosto(1024),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const m = () => paso().medida;
  const millon = cuentaDeUnMillon();

  const lado = (ops: number) =>
    Math.max(
      3,
      (ALTO_AREA - 28) * Math.sqrt(ops / Math.max(m().directo, m().fft)),
    );
  const razon = () => {
    const v = m().directo / m().fft;
    return v >= 1
      ? `${v.toFixed(1).replace(".", ",")} veces menos`
      : `${(1 / v).toFixed(1).replace(".", ",")} veces más`;
  };

  const medida = createMemo<Medida>(() => ({
    forma: "linea",
    marcas: paso().marcas,
    ejeX: "Coeficientes de cada polinomio",
    ejeY: "Operaciones",
    compacto: true,
    log: true,
    hasta: paso().hasta,
    series: paso().series,
  }));

  let pintada: unknown;
  createEffect(
    () => ({ g: grafica(), m: medida(), clave: r.pasos() }),
    ({ g, m, clave }) => {
      if (!g) return;
      g.pintar(m, clave !== pintada, !reducido());
      pintada = clave;
    },
  );

  onSettled(() => {
    if (!lienzoGrafica) return;
    const nodo = lienzoGrafica;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(nodo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(nodo));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });

  const enviar = (texto: string) => {
    const n = aceptarTamano(texto);
    if (!n) return setError("Usa una potencia de 2 entre 16 y 4096.");
    setError("");
    r.cargar(trazarCosto(n));
  };
  const lineas = () =>
    CODIGO_COSTO.map((texto, k) => ({ texto, activa: !r.espera() && k < 4 }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Coeficientes" valor={miles(m().n)} activa />
        <Dato nombre="Tamaño de la FFT" valor={miles(m().tamano)} />
        <Dato nombre="La FFT hace" valor={razon()} />
      </div>

      <svg
        role="img"
        aria-label={`Dos cuadrados de área proporcional al trabajo: directo ${miles(m().directo)} operaciones, FFT ${miles(m().fft)}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_AREA}`}
        class="h-auto w-full text-foreground"
      >
        <rect
          x={lienzo() / 4 - lado(m().directo) / 2}
          y={ALTO_AREA - 24 - lado(m().directo)}
          width={lado(m().directo)}
          height={lado(m().directo)}
          rx="4"
          class="fill-foreground/40 transition-all duration-300"
        />
        <rect
          x={(3 * lienzo()) / 4 - lado(m().fft) / 2}
          y={ALTO_AREA - 24 - lado(m().fft)}
          width={lado(m().fft)}
          height={lado(m().fft)}
          rx="4"
          class="fill-gold transition-all duration-300"
        />
        <Rotulo
          x={lienzo() / 4}
          y={ALTO_AREA - 6}
          texto={`Directo ${miles(m().directo)}`}
        />
        <Rotulo
          x={(3 * lienzo()) / 4}
          y={ALTO_AREA - 6}
          texto={`FFT ${miles(m().fft)}`}
        />
      </svg>

      <div
        ref={lienzoGrafica}
        role="img"
        aria-label="Operaciones del bucle doble y de la FFT según los coeficientes. Las cifras están arriba."
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <p class="m-0 type-caption text-muted-foreground">
        Contado en este navegador: los dos programas corren sobre los mismos
        polinomios y dan el mismo resultado. El área de cada cuadrado es su
        trabajo; en la gráfica, la escala sube de 10 en 10. Con un millón de
        coeficientes, la cuenta (no medida) da {miles(millon.productos)}{" "}
        productos contra {miles(millon.mariposas)} mariposas.
      </p>

      <CampoDatos
        etiqueta="Hasta cuántos coeficientes: potencia de 2, de 16 a 4096"
        inicial="1024"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Hasta 64", texto: "64" },
          { nombre: "Hasta 4096", texto: "4096" },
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
