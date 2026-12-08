/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createUniqueId } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  enPunto,
  leerDosPolinomios,
  potenciaDeDos,
  trazarPlan,
  trazarPuntos,
  trazarRedondeo,
  trazarValores,
  verAjustado,
  verCrudo,
  verPolinomio,
  type Complejo,
  type PasoPlan,
  type PasoPuntos,
  type PasoRedondeo,
  type PasoValores,
} from "@lib/study/escenas/fft";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Celda, Rotulo } from "./fft-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "valores" | "puntos" | "entero" | "tamano" | "redondeo";

const NEGATIVO = (v: number | string) => String(v).replace("-", "−");
const CAMPO =
  "A y B, separados por punto y coma, hasta 5 coeficientes de −9 a 9";

type Linea = { texto: string; fases?: readonly string[] };

const CODIGO_VALORES: readonly Linea[] = [
  { texto: "función multiplicar(a, b):" },
  { texto: "    n ← longitud(a) + longitud(b) − 1", fases: ["inicio"] },
  { texto: "    para cada punto p de los n:" },
  { texto: "        A[p] ← evaluar(a, p)", fases: ["evalua-a"] },
  { texto: "        B[p] ← evaluar(b, p)", fases: ["evalua-b"] },
  { texto: "        C[p] ← A[p] × B[p]", fases: ["multiplica"] },
  { texto: "    devolver C", fases: ["fin"] },
];

const CODIGO_PUNTOS = [
  "función curva(puntos):",
  "    k ← longitud(puntos)",
  "    devolver el polinomio de k coeficientes",
  "             que pasa por esos k puntos",
];

const CODIGO_PLAN: readonly Linea[] = [
  { texto: "función multiplicar_fft(a, b):" },
  {
    texto: "    n ← potencia de 2 ≥ longitud(a) + longitud(b) − 1",
    fases: ["tamano"],
  },
  { texto: "    A ← fft(a con ceros hasta n, ω)", fases: ["evalua-a"] },
  { texto: "    B ← fft(b con ceros hasta n, ω)", fases: ["evalua-b"] },
  { texto: "    para k desde 0 hasta n − 1:" },
  { texto: "        C[k] ← A[k] × B[k]", fases: ["multiplica"] },
  { texto: "    c ← fft(C, ω⁻¹)", fases: ["interpola"] },
  { texto: "    devolver redondear(c / n)", fases: ["divide", "fin"] },
];

const CODIGO_REDONDEO: readonly Linea[] = [
  { texto: "c ← fft(C, ω⁻¹) / n", fases: ["inicio"] },
  { texto: "para k desde 0 hasta longitud(c) − 1:" },
  { texto: "    r[k] ← redondear(c[k])", fases: ["coeficiente"] },
  { texto: "    # truncar(c[k]) quita decimales" },
  { texto: "devolver r", fases: ["fin"] },
];

export default function EscenaValores(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch>
      <Match when={c === "valores"}>
        <Valores />
      </Match>
      <Match when={c === "puntos"}>
        <Puntos />
      </Match>
      <Match when={c === "redondeo"}>
        <Redondeo />
      </Match>
      <Match when={(c === "entero" || c === "tamano") && c} keyed>
        {(capitulo) => <Plan capitulo={capitulo} />}
      </Match>
    </Switch>
  );
}

function Panel(props: {
  x: number;
  y: number;
  w: number;
  h: number;
  titulo: string;
  dominio: readonly [number, number];
  puntos: readonly { x: number; y: number; foco?: boolean }[];
  curvas: readonly { c: readonly number[]; heroe?: boolean }[];
  referencia?: readonly number[];
}) {
  const id = createUniqueId();
  const rango = createMemo(() => {
    const ys = [0, ...props.puntos.map((p) => p.y)];
    for (const c of [...props.curvas.map((v) => v.c), props.referencia ?? []])
      if (c.length) for (const p of props.puntos) ys.push(enPunto(c, p.x));
    const [lo, hi] = [Math.min(...ys), Math.max(...ys)];
    const margen = Math.max(1, (hi - lo) * 0.14);
    return [lo - margen, hi + margen] as const;
  });
  const px = (x: number) =>
    props.x +
    8 +
    ((x - props.dominio[0]) / (props.dominio[1] - props.dominio[0])) *
      (props.w - 16);
  const py = (y: number) =>
    props.y +
    props.h -
    ((y - rango()[0]) / (rango()[1] - rango()[0])) * props.h;
  const trazo = (c: readonly number[]) => {
    const pasos = 80;
    const [d0, d1] = props.dominio;
    return Array.from({ length: pasos + 1 }, (_, k) => {
      const x = d0 + ((d1 - d0) * k) / pasos;
      return `${k === 0 ? "M" : "L"}${px(x).toFixed(1)} ${py(enPunto(c, x)).toFixed(1)}`;
    }).join(" ");
  };
  return (
    <g>
      <clipPath id={id}>
        <rect x={props.x} y={props.y} width={props.w} height={props.h} />
      </clipPath>
      <rect
        x={props.x}
        y={props.y}
        width={props.w}
        height={props.h}
        rx="8"
        class="fill-none stroke-border"
      />
      <line
        x1={props.x}
        x2={props.x + props.w}
        y1={py(0)}
        y2={py(0)}
        class="stroke-border"
      />
      <Rotulo x={props.x + props.w / 2} y={props.y - 6} texto={props.titulo} />
      <g clip-path={`url(#${id})`}>
        <Show when={props.referencia}>
          <path
            d={trazo(props.referencia!)}
            fill="none"
            stroke-width="2.5"
            class="stroke-gold"
          />
        </Show>
        <For each={props.curvas}>
          {(v) => (
            <path
              d={trazo(v.c)}
              fill="none"
              stroke-width="2"
              stroke-dasharray={v.heroe ? undefined : "6 4"}
              class={v.heroe ? "stroke-gold" : "stroke-foreground"}
            />
          )}
        </For>
      </g>
      <For each={props.puntos}>
        {(p) => (
          <circle
            cx={px(p.x)}
            cy={py(p.y)}
            r={p.foco ? 7 : 5}
            class={p.foco ? "fill-gold" : "fill-foreground"}
          />
        )}
      </For>
    </g>
  );
}

function Valores() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoValores>(
    () => raiz,
    () => trazarValores([1, 2], [3, 4]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const hueco = 8;
  const panel = () => (lienzo() - 2 * hueco) / 3;
  const ALTO_PANEL = 150;
  const CIMA = 20;
  const dominio = () => [-0.4, paso().puntos.length - 0.6] as const;
  const fila = 30;
  const yTabla = () => CIMA + ALTO_PANEL + 12;
  const alto = () => yTabla() + fila * (paso().puntos.length + 1) + 2;
  const colPunto = 62;
  const colValor = () => (lienzo() - colPunto) / 3;
  const FASE = { a: "evalua-a", b: "evalua-b", c: "multiplica" } as const;
  const puntosDe = (clave: "a" | "b" | "c") =>
    paso().filas.flatMap((f, k) =>
      f[clave] === undefined
        ? []
        : [
            {
              x: f.punto,
              y: f[clave]!,
              foco: paso().activa === k && paso().fase === FASE[clave],
            },
          ],
    );

  const enviar = (texto: string) => {
    const l = leerDosPolinomios(texto);
    if (!l.ok) return setError(l.error);
    if (l.a.length > 4 || l.b.length > 4)
      return setError("Aquí caben hasta 4 coeficientes por polinomio.");
    setError("");
    r.cargar(trazarValores(l.a, l.b));
  };
  const lineas = () =>
    CODIGO_VALORES.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Productos al evaluar"
          valor={String(paso().productosEvaluar)}
          activa={paso().fase.startsWith("evalua")}
        />
        <Dato
          nombre="Productos al multiplicar"
          valor={String(paso().productosMultiplicar)}
          activa={paso().fase === "multiplica"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Curvas de A, B y su producto en los puntos ${paso().puntos.join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Panel
          x={0}
          y={CIMA}
          w={panel()}
          h={ALTO_PANEL}
          titulo="A"
          dominio={dominio()}
          puntos={puntosDe("a")}
          curvas={[{ c: paso().a }]}
        />
        <Panel
          x={panel() + hueco}
          y={CIMA}
          w={panel()}
          h={ALTO_PANEL}
          titulo="B"
          dominio={dominio()}
          puntos={puntosDe("b")}
          curvas={[{ c: paso().b }]}
        />
        <Panel
          x={2 * (panel() + hueco)}
          y={CIMA}
          w={panel()}
          h={ALTO_PANEL}
          titulo="A × B"
          dominio={dominio()}
          puntos={puntosDe("c")}
          curvas={
            paso().fase === "fin" ? [{ c: paso().producto, heroe: true }] : []
          }
        />
        <Rotulo x={colPunto / 2} y={yTabla() + 19} texto="punto" />
        <Rotulo x={colPunto + colValor() / 2} y={yTabla() + 19} texto="A" />
        <Rotulo x={colPunto + 1.5 * colValor()} y={yTabla() + 19} texto="B" />
        <Rotulo
          x={colPunto + 2.5 * colValor()}
          y={yTabla() + 19}
          texto="A × B"
        />
        <For keyed={false} each={paso().filas}>
          {(f, k) => {
            const y = () => yTabla() + fila * (k + 1);
            const celda = (
              col: number,
              v: number | undefined,
              foco: boolean,
            ) => (
              <Celda
                x={colPunto + col * colValor() + 2}
                y={y() + 1}
                w={colValor() - 4}
                h={fila - 3}
                texto={v === undefined ? "" : NEGATIVO(v)}
                foco={foco}
              />
            );
            const activa = () => paso().activa === k;
            return (
              <>
                <Rotulo
                  x={colPunto / 2}
                  y={y() + 19}
                  texto={String(f().punto)}
                />
                {celda(0, f().a, activa() && paso().fase === "evalua-a")}
                {celda(1, f().b, activa() && paso().fase === "evalua-b")}
                {celda(2, f().c, activa() && paso().fase === "multiplica")}
              </>
            );
          }}
        </For>
      </svg>

      <CampoDatos
        etiqueta="A y B, separados por punto y coma, hasta 4 coeficientes de −9 a 9"
        inicial="1, 2; 3, 4"
        accion="Evaluar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Dos parábolas", texto: "1, 0, 1; 2, -1, 1" },
          { nombre: "Con negativos", texto: "1, -1; 1, 1" },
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

function Puntos() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoPuntos>(
    () => raiz,
    () => trazarPuntos([1, 2], [3, 4]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const ALTO = 250;
  const n = () => paso().puntos.length;
  const enviar = (texto: string) => {
    const l = leerDosPolinomios(texto);
    if (!l.ok) return setError(l.error);
    if (l.a.length > 4 || l.b.length > 4)
      return setError("Aquí caben hasta 4 coeficientes por polinomio.");
    setError("");
    r.cargar(trazarPuntos(l.a, l.b));
  };
  const lineas = () =>
    CODIGO_PUNTOS.map((texto) => ({
      texto,
      activa: !r.espera() && paso().k > 0,
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Puntos" valor={`${paso().k} de ${n()}`} activa />
        <Dato
          nombre="¿Es el producto?"
          valor={paso().k === 0 ? "—" : paso().coincide ? "Sí" : "No"}
          activa={paso().coincide}
        />
      </div>

      <svg
        role="img"
        aria-label={`Producto en dorado y curva por ${paso().k} puntos. ${paso().coincide ? "Coinciden." : "Todavía no coinciden."}`}
        viewBox={`0 0 ${lienzo()} ${ALTO + 8}`}
        class="h-auto w-full text-foreground"
      >
        <Panel
          x={1}
          y={6}
          w={lienzo() - 2}
          h={ALTO}
          titulo=""
          dominio={[-0.4, n() - 0.6]}
          referencia={paso().producto}
          puntos={paso()
            .puntos.slice(0, paso().k)
            .map((x, k) => ({
              x,
              y: paso().valores[k]!,
              foco: k === paso().k - 1,
            }))}
          curvas={paso().k > 0 ? [{ c: paso().curva }] : []}
        />
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        En dorado, el producto de verdad: {verPolinomio(paso().producto)}. La
        línea de trazos es la curva más simple que pasa por tus puntos.
      </p>

      <CampoDatos
        etiqueta="A y B, separados por punto y coma, hasta 4 coeficientes de −9 a 9"
        inicial="1, 2; 3, 4"
        accion="Probar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Grado 4", texto: "1, 0, 1; 2, -1, 1" },
          { nombre: "Grado 6", texto: "1, 2, 0, -1; 1, -1, 1, 1" },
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

const TAMANOS = [
  { id: "2", nombre: "n = 2" },
  { id: "4", nombre: "n = 4" },
  { id: "8", nombre: "n = 8" },
] as const;

type Tamano = (typeof TAMANOS)[number]["id"];

function Plan(props: { capitulo: "entero" | "tamano" }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [datos, setDatos] = createSignal<{ a: number[]; b: number[] }>({
    a: [1, 2],
    b: [3, 4],
  });
  const [tamano, setTamano] = createSignal<Tamano>("2");
  const correr = (a: number[], b: number[]) =>
    c === "entero"
      ? trazarPlan(a, b)
      : trazarPlan(a, b, Number(tamano()), true);
  const r = usarPasos<PasoPlan>(
    () => raiz,
    () => correr([1, 2], [3, 4]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().n;
  const fila = 31;
  const colPunto = () => Math.min(92, lienzo() * 0.22);
  const colValor = () => (lienzo() - colPunto()) / 3;
  const CIMA = 24;
  const yCoef = () => CIMA + n() * fila + 18;
  const largo = () => Math.max(n(), paso().exacto.length);
  const etiqueta = 44;
  const caja = () => Math.min(64, (lienzo() - etiqueta) / largo());
  const conCorrecto = () => c === "tamano" && paso().fase === "fin";
  const alto = () => yCoef() + (conCorrecto() ? 144 : 78);
  const caracteres = () => Math.floor((colValor() - 8) / 7.4);
  const texto = (z: Complejo | undefined) =>
    z ? verAjustado(z, caracteres()) : "";
  const cruza = (de: number, a: number) => {
    const y0 = yCoef() + 94;
    const y1 = yCoef() + 76;
    const x0 = etiqueta + (de + 0.5) * caja();
    const x1 = etiqueta + (a + 0.5) * caja();
    return `M${x0} ${y0} Q${(x0 + x1) / 2} ${y0 + 10} ${x1} ${y1}`;
  };

  const enviar = (t: string) => {
    const l = leerDosPolinomios(t);
    if (!l.ok) return setError(l.error);
    setError("");
    setDatos({ a: l.a, b: l.b });
    r.cargar(correr(l.a, l.b));
  };
  const elegir = (v: Tamano) => {
    setTamano(v);
    r.cargar(correr(datos().a, datos().b));
  };
  const lineas = () =>
    CODIGO_PLAN.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const verdict = () =>
    paso().bien === undefined ? "—" : paso().bien ? "Sí" : "No";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Coeficientes del producto"
          valor={String(paso().minimo)}
        />
        <Dato
          nombre="n"
          valor={String(n())}
          activa={paso().fase === "tamano"}
        />
        <Dato
          nombre="¿Salió bien?"
          valor={verdict()}
          activa={paso().bien === true}
        />
      </div>

      <Show when={c === "tamano"}>
        <Selector
          etiqueta={`Tamaño de la transformada (la potencia de 2 correcta es ${potenciaDeDos(paso().minimo)})`}
          opciones={TAMANOS}
          valor={tamano}
          alElegir={elegir}
        />
      </Show>

      <svg
        role="img"
        aria-label={`Valores en ${n()} puntos del círculo. ${paso().texto}`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Rotulo x={colPunto() / 2} y={16} texto="punto" />
        <Rotulo x={colPunto() + colValor() / 2} y={16} texto="A" />
        <Rotulo x={colPunto() + 1.5 * colValor()} y={16} texto="B" />
        <Rotulo x={colPunto() + 2.5 * colValor()} y={16} texto="A × B" />
        <For keyed={false} each={paso().filas}>
          {(f, k) => {
            const y = () => CIMA + k * fila;
            const activa = () => paso().activa === k;
            return (
              <>
                <text
                  x={colPunto() / 2}
                  y={y() + fila / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {verAjustado(f().punto, Math.floor(colPunto() / 7.4))}
                </text>
                <Celda
                  x={colPunto() + 2}
                  y={y() + 1}
                  w={colValor() - 4}
                  h={fila - 3}
                  texto={texto(f().a)}
                  foco={paso().fase === "evalua-a"}
                />
                <Celda
                  x={colPunto() + colValor() + 2}
                  y={y() + 1}
                  w={colValor() - 4}
                  h={fila - 3}
                  texto={texto(f().b)}
                  foco={paso().fase === "evalua-b"}
                />
                <Celda
                  x={colPunto() + 2 * colValor() + 2}
                  y={y() + 1}
                  w={colValor() - 4}
                  h={fila - 3}
                  texto={texto(f().c)}
                  foco={activa()}
                />
              </>
            );
          }}
        </For>
        <Fila
          y={yCoef()}
          nombre="c"
          valores={paso().crudo?.map((v) => NEGATIVO(Math.round(v)))}
          largo={largo()}
          caja={caja()}
          etiqueta={etiqueta}
          foco={paso().fase === "interpola"}
        />
        <Fila
          y={yCoef() + 40}
          nombre="c / n"
          valores={paso().coeficientes?.map(NEGATIVO)}
          largo={largo()}
          caja={caja()}
          etiqueta={etiqueta}
          foco={paso().fase === "divide"}
          mal={paso().bien === false}
        />
        <Show when={conCorrecto()}>
          <Fila
            y={yCoef() + 2 * 40 + 26}
            nombre="debía"
            valores={paso().exacto.map(NEGATIVO)}
            largo={largo()}
            caja={caja()}
            etiqueta={etiqueta}
          />
          <For each={paso().envueltos}>
            {(e) => (
              <path
                d={cruza(e.de, e.a)}
                fill="none"
                stroke-width="2"
                stroke-dasharray="5 3"
                class="stroke-destructive"
              />
            )}
          </For>
        </Show>
      </svg>

      <CampoDatos
        etiqueta={CAMPO}
        inicial="1, 2; 3, 4"
        accion="Multiplicar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "3 por 3", texto: "1, 2, 3; 4, 5, 6" },
          { nombre: "Con negativos", texto: "1, -1; 1, 1" },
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
        <Show when={paso().fase === "fin" && paso().bien === false}>
          <p class="m-0 type-body font-semibold">
            Prueba con un n que alcance: {potenciaDeDos(paso().minimo)}.
          </p>
        </Show>
      </Lateral>
    </div>
  );
}

function Fila(props: {
  y: number;
  nombre: string;
  valores: readonly string[] | undefined;
  largo: number;
  caja: number;
  etiqueta: number;
  foco?: boolean;
  mal?: boolean;
}) {
  return (
    <>
      <Rotulo x={0} y={props.y + 22} texto={props.nombre} ancla="start" />
      <For each={Array.from({ length: props.largo }, (_, k) => k)}>
        {(k) => (
          <>
            <Rotulo
              x={props.etiqueta + (k + 0.5) * props.caja}
              y={props.y}
              texto={`x${"⁰¹²³⁴⁵⁶⁷⁸⁹"[k]}`}
            />
            <Celda
              x={props.etiqueta + k * props.caja + 1}
              y={props.y + 4}
              w={props.caja - 2}
              h={30}
              chico={props.caja < 44}
              texto={props.valores?.[k] ?? ""}
              foco={props.foco}
              mal={props.mal}
            />
          </>
        )}
      </For>
    </>
  );
}

function Redondeo() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoRedondeo>(
    () => raiz,
    () => trazarRedondeo([7, 3, 9, 2, 5], [8, 1, 6, 4, 3]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const FILA = 31;
  const CIMA = 24;
  const col0 = 32;
  const colEntero = () => Math.min(84, (lienzo() - col0) * 0.25);
  const colCruda = () => lienzo() - col0 - 2 * colEntero();
  const alto = () => CIMA + paso().crudo.length * FILA + 2;
  const enviar = (texto: string) => {
    const l = leerDosPolinomios(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarRedondeo(l.a, l.b));
  };
  const lineas = () =>
    CODIGO_REDONDEO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={String(paso().n)} />
        <Dato
          nombre="Fallos al truncar"
          valor={String(paso().fallosTruncar)}
          activa={paso().fallosTruncar > 0}
        />
      </div>

      <svg
        role="img"
        aria-label={`${paso().visibles} coeficientes vistos de ${paso().crudo.length}. Truncar falló en ${paso().fallosTruncar}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Rotulo x={col0 + colCruda() / 2} y={16} texto="sale de la inversa" />
        <Rotulo
          x={col0 + colCruda() + colEntero() / 2}
          y={16}
          texto="truncar"
        />
        <Rotulo
          x={col0 + colCruda() + 1.5 * colEntero()}
          y={16}
          texto="redondear"
        />
        <For keyed={false} each={paso().crudo}>
          {(v, k) => {
            const visto = () => k < paso().visibles;
            const y = () => CIMA + k * FILA;
            const malo = () =>
              visto() && paso().truncado[k] !== paso().exacto[k];
            return (
              <>
                <Rotulo
                  x={col0 / 2}
                  y={y() + 20}
                  texto={`x${"⁰¹²³⁴⁵⁶⁷⁸⁹"[k]}`}
                />
                <Celda
                  x={col0 + 1}
                  y={y() + 1}
                  w={colCruda() - 2}
                  h={FILA - 3}
                  chico
                  texto={visto() ? verCrudo(v()) : ""}
                  foco={
                    k === paso().visibles - 1 && paso().fase === "coeficiente"
                  }
                />
                <Celda
                  x={col0 + colCruda() + 1}
                  y={y() + 1}
                  w={colEntero() - 2}
                  h={FILA - 3}
                  mal={malo()}
                  texto={
                    visto()
                      ? `${NEGATIVO(paso().truncado[k]!)}${malo() ? " ✗" : ""}`
                      : ""
                  }
                />
                <Celda
                  x={col0 + colCruda() + colEntero() + 1}
                  y={y() + 1}
                  w={colEntero() - 2}
                  h={FILA - 3}
                  texto={visto() ? NEGATIVO(paso().redondeado[k]!) : ""}
                />
              </>
            );
          }}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Esos decimales son reales: los calculó este navegador. El producto
        exacto es {verPolinomio(paso().exacto)}.
      </p>

      <CampoDatos
        etiqueta={CAMPO}
        inicial="7, 3, 9, 2, 5; 8, 1, 6, 4, 3"
        accion="Calcular"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Otro largo", texto: "3, 1, 4, 1, 5; 9, 2, 6, 5, 3" },
          { nombre: "El del ejemplo", texto: "1, 2; 3, 4" },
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
