/** @jsxImportSource @solidjs/web */
import {
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  conEspacios,
  medirRadix,
  trazarDoblar,
  trazarFactores,
  trazarPrecio,
  trazarPromesas,
  trazarRadix,
  trazarTabla,
  type FilaPrecio,
  type PasoDoblar,
  type PasoFactores,
  type PasoPrecio,
  type PasoPromesa,
  type PasoTabla,
} from "@lib/study/escenas/limite-de-ordenar";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo =
  "doblar" | "tabla" | "factores" | "promesas" | "precio" | "radix";

export default function EscenaPiso(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Precio radix={props.capitulo === "radix"} />}>
      <Match when={props.capitulo === "doblar"}>
        <Doblar />
      </Match>
      <Match when={props.capitulo === "tabla"}>
        <Tabla />
      </Match>
      <Match when={props.capitulo === "factores"}>
        <Factores />
      </Match>
      <Match when={props.capitulo === "promesas"}>
        <Promesas />
      </Match>
    </Switch>
  );
}

const RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const conActiva = (texto: readonly string[], activa: (k: number) => boolean) =>
  texto.map((t, k) => ({ texto: t, activa: activa(k) }));

function usarGrafica(
  lienzo: () => HTMLDivElement | undefined,
  medida: () => Medida,
  clave: () => string,
) {
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  let pintada = "";
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      const m = medida();
      return [g, m, clave()] as const;
    },
    (next) => {
      if (!next) return;
      const [g, m, key] = next;
      g.pintar(m, key !== pintada, !reducido());
      pintada = key;
    },
  );
  onSettled(() => {
    const nodo = lienzo();
    if (!nodo) return;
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
}

const CODIGO_DOBLAR = [
  "hojas ← 1                # h = 0",
  "repetir:",
  "    h ← h + 1            # una comparación más",
  "    hojas ← hojas × 2",
  "hasta hojas ≥ n!",
  "# 2^h ≥ n!, es decir, h ≥ log₂(n!)",
];

const ALTO_ESCALERA = 240;

function Doblar() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarDoblar(3),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 2, max: 12, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarDoblar(l.valores[0]!));
  };
  const lineas = () =>
    conActiva(CODIGO_DOBLAR, (k) => {
      if (r.espera()) return false;
      if (paso().h === 0) return k === 0;
      return paso().h === paso().minimo ? k === 4 : k === 2 || k === 3;
    });

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Comparaciones, h" valor={String(paso().h)} activa />
        <Dato nombre="Hojas que caben" valor={paso().capacidad} />
        <Dato
          nombre={`${paso().n}!, hojas necesarias`}
          valor={paso().ordenes}
        />
      </div>

      <Escalera paso={paso} ancho={ancho} />

      <p class="m-0 type-caption text-muted-foreground">
        Cada escalón es una comparación más y el doble de hojas. La línea dorada
        son las hojas que hacen falta.
      </p>

      <CampoDatos
        etiqueta="n, cuántos valores (de 2 a 12)"
        inicial="3"
        accion="Subir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "4 valores", texto: "4" },
          { nombre: "8 valores", texto: "8" },
          { nombre: "12 valores", texto: "12" },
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

function Escalera(props: { paso: () => PasoDoblar; ancho: () => number }) {
  const paso = props.paso;
  const lienzo = () => props.ancho() - 40;
  const pie = ALTO_ESCALERA - 18;
  const cols = createMemo(() =>
    Array.from({ length: paso().minimo + 1 }, (_, k) => k),
  );
  const col = () => lienzo() / cols().length;
  const unidad = () => (pie - 34) / (paso().minimo + 1);
  const yDe = (h: number) => pie - (h + 1) * unidad();
  const yTecho = () => pie - (paso().techo + 1) * unidad();
  const rotulo = () =>
    paso().h === 0
      ? "h = 0: 1 hoja"
      : `h = ${paso().h}: ${paso().h > 12 ? `2^${paso().h}` : paso().capacidad} hojas`;
  const cada = () => (col() < 20 ? 5 : 1);

  return (
    <svg
      role="img"
      aria-label={`Escalera de ${paso().minimo + 1} escalones. Con ${paso().h} comparaciones caben ${paso().capacidad} hojas; hacen falta ${paso().ordenes}.`}
      viewBox={`0 0 ${lienzo()} ${ALTO_ESCALERA}`}
      class="h-auto w-full text-foreground"
    >
      <For each={cols()}>
        {(h) => (
          <g>
            <rect
              x={h * col() + 1}
              y={yDe(h)}
              width={Math.max(1, col() - 2)}
              height={pie - yDe(h)}
              rx="4"
              stroke-width="1.5"
              data-foco={h === paso().h ? "" : undefined}
              class={[
                "escena-cubeta transition-opacity duration-200",
                h > paso().h ? "opacity-30" : "",
              ]}
            />
            <Show when={h % cada() === 0}>
              <text
                x={h * col() + col() / 2}
                y={ALTO_ESCALERA - 4}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {h}
              </text>
            </Show>
          </g>
        )}
      </For>
      <line
        x1={0}
        x2={lienzo()}
        y1={yTecho()}
        y2={yTecho()}
        stroke-width="2.5"
        class="stroke-gold"
      />
      <text x={0} y={yTecho() - 7} class="fill-current text-[13px]">
        {paso().ordenes} órdenes
      </text>
      <text
        x={lienzo()}
        y={13}
        text-anchor="end"
        class="fill-current font-mono text-[13px] font-semibold"
      >
        {rotulo()}
      </text>
    </svg>
  );
}

const CODIGO_TABLA = [
  "para cada n de la tabla:",
  "    mínimo ← ⌈log₂(n!)⌉",
  "    a ← peor entrada de merge sort",
  "    contar comparaciones de merge_sort(a)",
];

function Tabla() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [extra, setExtra] = createSignal<readonly number[]>([]);
  const r = usarPasos<PasoTabla>(
    () => raiz,
    () => trazarTabla(),
  );
  const paso = r.paso;
  const hasta = createMemo(() =>
    r.espera() ? paso().hasta - 1 : paso().hasta,
  );
  const medida = createMemo<Medida>(() => {
    const f = paso().filas;
    return {
      forma: "linea",
      marcas: f.map((x) => x.n),
      ejeX: "n, valores",
      ejeY: "Comparaciones",
      log: true,
      compacto: true,
      hasta: hasta(),
      series: [
        { nombre: "Mínimo", valores: f.map((x) => x.minimo), tono: "heroe" },
        { nombre: "Merge sort", valores: f.map((x) => x.mezcla), tono: "base" },
        {
          nombre: "Inserción",
          valores: f.map((x) => x.insercion),
          tono: "referencia",
        },
      ],
    };
  });
  usarGrafica(
    () => lienzo,
    medida,
    () => extra().join(),
  );

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: 2000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    const n = l.valores[0]!;
    const nuevos = [...extra(), n];
    setExtra(nuevos);
    const pasos = trazarTabla(nuevos);
    r.cargar(pasos);
    r.irA(pasos[0]!.filas.findIndex((f) => f.n === n));
  };
  const lineas = () => conActiva(CODIGO_TABLA, (k) => !r.espera() && k > 0);

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div
        ref={lienzo}
        role="img"
        aria-label="Mínimo de comparaciones, merge sort e inserción según n. Los datos del mínimo y de merge sort están en la tabla de abajo."
        class="h-[clamp(13rem,30dvh,20rem)] w-full"
      />

      <table class="w-full border-collapse font-mono text-[13px]">
        <caption class="pb-1 text-left font-sans type-caption text-muted-foreground">
          Merge sort, medido en su peor entrada
        </caption>
        <thead>
          <tr class="text-left text-muted-foreground">
            <th scope="col" class="py-1 pr-2 font-normal">
              n
            </th>
            <th scope="col" class="py-1 pr-2 font-normal">
              n!
            </th>
            <th scope="col" class="py-1 pr-2 text-right font-normal">
              Mínimo
            </th>
            <th scope="col" class="py-1 text-right font-normal">
              Merge sort
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={paso().filas}>
            {(f, k) => {
              const vista = () => k() < hasta();
              return (
                <tr
                  aria-current={k() === hasta() - 1 ? "true" : undefined}
                  class={[
                    "border-t border-border",
                    k() === hasta() - 1 ? "font-semibold" : "",
                  ]}
                >
                  <td class="py-1 pr-2">{conEspacios(f.n)}</td>
                  <td class="py-1 pr-2">{vista() ? f.ordenes : "—"}</td>
                  <td class="py-1 pr-2 text-right">
                    {vista() ? conEspacios(f.minimo) : "—"}
                  </td>
                  <td class="py-1 text-right">
                    {vista() ? conEspacios(f.mezcla) : "—"}
                  </td>
                </tr>
              );
            }}
          </For>
        </tbody>
      </table>

      <CampoDatos
        etiqueta="Añade otro n (de 2 a 2000)"
        inicial="64"
        accion="Medir"
        error={error}
        alEnviar={enviar}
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

const CODIGO_FACTORES = [
  "n! = n · (n − 1) · … · 1",
  "n! ≥ (n/2) elevado a n/2",
  "log₂(n!) ≥ (n/2) · log₂(n/2)",
  "(n/2) · log₂(n/2) crece como n log n",
];

const FASE_LINEA: Record<PasoFactores["fase"], number> = {
  todos: 0,
  mitad: 0,
  recorta: 1,
  logaritmo: 2,
  crece: 3,
};

const ALTO_BARRAS = 220;
const uno = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 1 });

function Factores() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarFactores(8),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 4, max: 32, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarFactores(l.valores[0]!));
  };
  const lineas = () =>
    conActiva(
      CODIGO_FACTORES,
      (k) => !r.espera() && k === FASE_LINEA[paso().fase],
    );
  const conteo = () =>
    paso().fase !== "todos" || !r.espera() ? String(paso().grandes) : "?";

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre={`Factores ≥ ${uno(paso().n / 2)}`} valor={conteo()} />
        <Dato nombre={`log₂(${paso().n}!)`} valor={uno(paso().real)} />
        <Dato
          nombre="(n/2) · log₂(n/2)"
          valor={uno(paso().cota)}
          activa={paso().fase === "logaritmo"}
        />
      </div>

      <Barras paso={paso} ancho={ancho} tapada={() => Boolean(r.espera())} />

      <CampoDatos
        etiqueta="n, de 4 a 32"
        inicial="8"
        accion="Dibujar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "n = 7", texto: "7" },
          { nombre: "n = 16", texto: "16" },
          { nombre: "n = 32", texto: "32" },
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

function Barras(props: {
  paso: () => PasoFactores;
  ancho: () => number;
  tapada: () => boolean;
}) {
  const paso = props.paso;
  const lienzo = () => props.ancho() - 40;
  const pie = ALTO_BARRAS - 4;
  const unidad = () => (pie - 22) / paso().n;
  const col = () => lienzo() / paso().n;
  const recortado = () => {
    const f = paso().fase;
    return f === "recorta" || f === "logaritmo" || f === "crece";
  };
  const grande = (f: number) => f >= paso().n / 2;
  const alto = (f: number) => {
    if (!recortado()) return f * unidad();
    return grande(f) ? (paso().n / 2) * unidad() : 0;
  };
  const yMitad = () => pie - (paso().n / 2) * unidad();
  const clase = (f: number) => {
    if (paso().fase === "todos" || !grande(f)) return "fill-foreground/25";
    return "fill-gold/70";
  };

  return (
    <svg
      role="img"
      aria-label={`${paso().n} barras, de ${paso().n} a 1. Línea en ${uno(paso().n / 2)}.`}
      viewBox={`0 0 ${lienzo()} ${ALTO_BARRAS}`}
      class="h-auto w-full text-foreground"
    >
      <For keyed={false} each={paso().factores}>
        {(f, k) => (
          <g>
            <rect
              x={k * col() + 1}
              y={pie - alto(f())}
              width={Math.max(1, col() - 2)}
              height={alto(f())}
              rx="3"
              class={["transition-all duration-500", clase(f())]}
            />
            <Show when={col() >= 22 && alto(f()) > 0}>
              <text
                x={k * col() + col() / 2}
                y={pie - alto(f()) - 5}
                text-anchor="middle"
                class="fill-current font-mono text-[12px]"
              >
                {recortado() ? uno(paso().n / 2) : f()}
              </text>
            </Show>
          </g>
        )}
      </For>
      <Show when={!props.tapada()}>
        <line
          x1={0}
          x2={lienzo()}
          y1={yMitad()}
          y2={yMitad()}
          stroke-width="2"
          class="stroke-gold"
        />
        <text
          x={lienzo()}
          y={yMitad() - 7}
          text-anchor="end"
          class="fill-current text-[13px]"
        >
          n/2 = {uno(paso().n / 2)}
        </text>
      </Show>
    </svg>
  );
}

const CODIGO_PROMESA = [
  "función juzgar(afirmación):",
  "    si no habla del peor caso:",
  "        el piso no aplica",
  "    si no ordena solo comparando:",
  "        el piso no aplica",
  "    si promete menos que ⌈log₂(n!)⌉:",
  "        es imposible",
];

const ALTO_REGLA = 108;
const Y_REGLA = 58;
const MARCAS = [1, 10, 100, 1000, 10_000, 100_000, 1_000_000];
const NOMBRE_MARCA = ["1", "10", "100", "1000", "10 mil", "100 mil", "1 M"];
const sn = (b: boolean) => (b ? "Sí" : "No");

function Promesas() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarPromesas(),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const visto = () => paso().marca !== undefined;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 0,
      max: 1_000_000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    const [n, comparaciones] = l.valores as [number, number];
    if (n < 2 || n > 2000) return setError("n va de 2 a 2000.");
    setError("");
    r.cargar(trazarPromesas({ n, comparaciones }));
  };
  const lineas = () => {
    const p = paso();
    return conActiva(CODIGO_PROMESA, (k) => {
      if (!visto()) return false;
      if (!p.peor) return k === 1 || k === 2;
      if (!p.compara) return k === 3 || k === 4;
      return k === 5 || (!p.puede && k === 6);
    });
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="¿Habla del peor caso?"
          valor={visto() ? sn(paso().peor) : "?"}
          activa={visto() && !paso().peor}
        />
        <Dato
          nombre="¿Solo compara?"
          valor={visto() ? sn(paso().compara) : "?"}
          activa={visto() && !paso().compara}
        />
        <Dato
          nombre="¿Baja del mínimo?"
          valor={visto() ? sn(paso().marca! < paso().piso) : "?"}
          activa={visto() && paso().peor && paso().compara}
        />
      </div>

      <Regla paso={paso} ancho={ancho} />

      <p class="m-0 type-caption text-muted-foreground">
        Regla de comparaciones: cada marca vale diez veces la anterior. La
        franja roja es lo que el mínimo prohíbe, y el triángulo lo que afirma la
        frase, con {conEspacios(paso().n)} valores.
      </p>

      <CampoDatos
        etiqueta="Tu promesa: n, comparaciones"
        inicial="1000, 5000"
        accion="Juzgar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "1000, 8530", texto: "1000, 8530" },
          { nombre: "5, 7", texto: "5, 7" },
          { nombre: "8, 15", texto: "8, 15" },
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

function Regla(props: { paso: () => PasoPromesa; ancho: () => number }) {
  const paso = props.paso;
  const lienzo = () => props.ancho() - 40;
  const xDe = (v: number) =>
    10 + (Math.log10(Math.max(1, v)) / 6) * (lienzo() - 30);
  const xPiso = () => xDe(paso().piso);
  const anclaPiso = () =>
    xPiso() > lienzo() * 0.6 ? "end" : xPiso() < 60 ? "start" : "middle";
  const xMarca = () => xDe(paso().marca ?? 1);
  return (
    <svg
      role="img"
      aria-label={`Mínimo: ${paso().piso}. ${paso().marca === undefined ? "Afirmación sin juzgar." : `La afirmación dice ${paso().marca}.`}`}
      viewBox={`0 0 ${lienzo()} ${ALTO_REGLA}`}
      class="h-auto w-full text-foreground"
    >
      <rect
        x={xDe(1)}
        y={Y_REGLA - 12}
        width={Math.max(0, xPiso() - xDe(1))}
        height={12}
        class="fill-destructive/15"
      />
      <line
        x1={xDe(1)}
        x2={xDe(1_000_000)}
        y1={Y_REGLA}
        y2={Y_REGLA}
        stroke-width="1.5"
        class="stroke-border"
      />
      <For keyed={false} each={MARCAS}>
        {(m, k) => (
          <g>
            <line
              x1={xDe(m())}
              x2={xDe(m())}
              y1={Y_REGLA}
              y2={Y_REGLA + 5}
              stroke-width="1.5"
              class="stroke-border"
            />
            <text
              x={xDe(m())}
              y={Y_REGLA + 18}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[11px]"
            >
              {NOMBRE_MARCA[k]}
            </text>
          </g>
        )}
      </For>
      <line
        x1={xPiso()}
        x2={xPiso()}
        y1={20}
        y2={Y_REGLA + 3}
        stroke-width="2.5"
        class="stroke-gold"
      />
      <text
        x={xPiso()}
        y={13}
        text-anchor={anclaPiso()}
        class="fill-current font-mono text-[13px] font-semibold"
      >
        mínimo {conEspacios(paso().piso)}
      </text>
      <Show when={paso().marca !== undefined}>
        <Vuelo x={xMarca} y={() => Y_REGLA + 24}>
          <path d="M0 0 L7 10 L-7 10 Z" class="fill-foreground" />
          <text
            y={22}
            text-anchor={xMarca() > lienzo() - 50 ? "end" : "middle"}
            class="fill-current font-mono text-[13px] font-semibold"
          >
            {conEspacios(paso().marca ?? 0)}
          </text>
        </Vuelo>
      </Show>
    </svg>
  );
}

const CODIGO_PRECIO = [
  "para cada k de 10 a 1 000 000:",
  "    a ← n claves al azar entre 0 y k",
  "    contar los pasos de conteo(a, k)",
  "    contar comparaciones de merge_sort(a)",
];

const CODIGO_RADIX = [
  "para cada n de 1000 a 1 000 000:",
  "    a ← n enteros de 32 bits al azar",
  "    contar los pasos de digitos(a), base 256",
  "    contar comparaciones de merge_sort(a)",
];

function Precio(props: { radix: boolean }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [n, setN] = createSignal(1000);
  const r = usarPasos<PasoPrecio>(
    () => raiz,
    () => (props.radix ? trazarRadix(medirRadix()) : trazarPrecio(n())),
  );
  const paso = r.paso;
  const hasta = createMemo(() =>
    props.radix || !r.espera() ? paso().hasta : paso().hasta - 1,
  );
  const nombre = props.radix ? "Dígitos" : "Conteo";
  const medida = createMemo<Medida>(() => {
    const f: readonly FilaPrecio[] = paso().filas;
    return {
      forma: "linea",
      marcas: f.map((x) => conEspacios(x.marca)),
      ejeX: props.radix ? "n, valores" : `k, con n = ${conEspacios(n())}`,
      ejeY: "Pasos",
      log: true,
      compacto: true,
      hasta: hasta(),
      series: [
        { nombre, valores: f.map((x) => x.lineal), tono: "heroe" },
        { nombre: "Merge sort", valores: f.map((x) => x.mezcla), tono: "base" },
      ],
    };
  });
  usarGrafica(
    () => lienzo,
    medida,
    () => String(n()),
  );
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 10,
      max: 100_000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    r.cargar(trazarPrecio(l.valores[0]!));
  };
  const lineas = () =>
    conActiva(
      props.radix ? CODIGO_RADIX : CODIGO_PRECIO,
      (k) => !r.espera() && k >= 2,
    );

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div
        ref={lienzo}
        role="img"
        aria-label={`Pasos de ${nombre.toLowerCase()} y comparaciones de merge sort. Los datos están en la tabla de abajo.`}
        class="h-[clamp(13rem,30dvh,20rem)] w-full"
      />

      <table class="w-full border-collapse font-mono text-[13px]">
        <caption class="pb-1 text-left font-sans type-caption text-muted-foreground">
          Contados en este navegador
        </caption>
        <thead>
          <tr class="text-left text-muted-foreground">
            <th scope="col" class="py-1 pr-2 font-normal">
              {props.radix ? "n" : "k"}
            </th>
            <th scope="col" class="py-1 pr-2 text-right font-normal">
              {nombre}
            </th>
            <th scope="col" class="py-1 text-right font-normal">
              Merge sort
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={paso().filas}>
            {(f, k) => (
              <tr
                aria-current={k() === hasta() - 1 ? "true" : undefined}
                class={[
                  "border-t border-border",
                  k() === hasta() - 1 ? "font-semibold" : "",
                ]}
              >
                <td class="py-1 pr-2">{conEspacios(f.marca)}</td>
                <td class="py-1 pr-2 text-right">
                  {k() < hasta() ? conEspacios(f.lineal) : "—"}
                </td>
                <td class="py-1 text-right">
                  {k() < hasta() ? conEspacios(f.mezcla) : "—"}
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>

      <Show when={!props.radix}>
        <CampoDatos
          etiqueta="n, cuántos valores (de 10 a 100 000)"
          inicial="1000"
          accion="Medir"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "n = 100", texto: "100" },
            { nombre: "n = 100 000", texto: "100000" },
          ]}
        />
      </Show>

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
