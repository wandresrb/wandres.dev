/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { cifra } from "@lib/study/escenas/costo-total";
import { dec } from "@lib/study/escenas/streaming";
import {
  DIJKSTRA,
  MESES,
  PREPROCESAR,
  alturaEn,
  costoTotal,
  legibleBytes,
  pasosAmortiza,
  pasosCruce,
  pasosDecision,
  pasosRango,
  pasosResumen,
  pasosSuma,
  pasosSupuestos,
  type Opcion,
  type PasoDecision,
  type PasoPlano,
  type PasoResumen,
  type PasoSuma,
} from "@lib/study/escenas/restricciones-reales";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  | "suma"
  | "cruce"
  | "amortiza"
  | "supuestos"
  | "rango"
  | "resumen"
  | "decision";

interface Linea {
  texto: string;
  activa?: boolean;
}

function Marco(props: {
  fijar: (el: HTMLDivElement) => void;
  raiz: () => HTMLDivElement | undefined;
  r: {
    paso: () => { texto: string };
    espera: () => ReturnType<ReturnType<typeof usarPasos>["espera"]>;
    aviso: () => string;
    responder: (o: string) => void;
    corriendo: () => boolean;
    teclas: (e: KeyboardEvent) => void;
  };
  codigo: () => readonly Linea[];
  children: JSX.Element;
}) {
  return (
    <div
      ref={props.fijar}
      onKeyDown={props.r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      {props.children}
      <Lateral ancla={props.raiz} codigo={props.codigo}>
        <Relato
          paso={props.r.paso}
          espera={props.r.espera}
          aviso={props.r.aviso}
          responder={props.r.responder}
          corriendo={props.r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const leerVolumen = (texto: string) =>
  leerNumeros(texto, { min: 1, max: 5000, largoMin: 1, largoMax: 1 });

const PIEZAS = [
  { nombre: "Construir", tono: "fill-foreground/25" },
  { nombre: "Fijo", tono: "fill-foreground/60" },
  { nombre: "Volumen", tono: "fill-gold" },
];

const CODIGO_SUMA = [
  "función costo(opción, meses, volumen):",
  "    total ← opción.construir",
  "    total ← total + meses × opción.fijo",
  "    total ← total + meses × opción.por_millón × volumen",
  "    devolver total",
];

const ALTO_BARRA = 44;
const FILA_BARRA = 84;

function Suma() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoSuma>(
    () => raiz,
    () => pasosSuma(DIJKSTRA, PREPROCESAR, MESES, 100),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const escala = () => {
    const p = paso();
    const mayor = Math.max(
      costoTotal(p.a, p.meses, p.volumen),
      costoTotal(p.b, p.meses, p.volumen),
    );
    return (lienzo() - 2) / mayor;
  };
  const partes = (o: Opcion) => {
    const p = paso();
    return [o.construir, p.meses * o.fijo, p.meses * o.unidad * p.volumen];
  };
  const enviar = (texto: string) => {
    const l = leerVolumen(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(pasosSuma(DIJKSTRA, PREPROCESAR, MESES, l.valores[0]!));
  };
  const lineas = () =>
    CODIGO_SUMA.map((texto, k) => ({
      texto,
      activa: !r.espera() && k === paso().piezas && k > 0,
    }));
  const total = (o: Opcion) =>
    paso().piezas === 3
      ? cifra(costoTotal(o, paso().meses, paso().volumen))
      : "?";

  const Fila = (f: { o: () => Opcion; y: number }) => {
    const x = (k: number) =>
      partes(f.o())
        .slice(0, k)
        .reduce((s, v) => s + v, 0) *
        escala() +
      1;
    return (
      <g>
        <text
          x={2}
          y={f.y + 14}
          class="fill-foreground text-[14px] font-semibold"
        >
          {f.o().nombre}
        </text>
        <rect
          x={1}
          y={f.y + 24}
          width={Math.max(0, lienzo() - 2)}
          height={ALTO_BARRA}
          rx="8"
          stroke-width="1.5"
          class="escena-cubeta"
        />
        <For each={PIEZAS} keyed={false}>
          {(pz, k) => (
            <Show when={k < paso().piezas}>
              <rect
                x={x(k)}
                y={f.y + 24}
                width={Math.max(0, partes(f.o())[k]! * escala())}
                height={ALTO_BARRA}
                class={[pz().tono, "transition-all duration-500"]}
              />
            </Show>
          )}
        </For>
      </g>
    );
  };

  return (
    <Marco fijar={(el) => (raiz = el)} raiz={() => raiz} r={r} codigo={lineas}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Volumen al mes" valor={`${paso().volumen} M`} />
        <Dato nombre="Horizonte" valor={`${paso().meses} meses`} />
        <Dato nombre={paso().a.nombre} valor={total(paso().a)} />
        <Dato
          nombre={paso().b.nombre}
          valor={total(paso().b)}
          activa={paso().piezas === 3}
        />
      </div>
      <svg
        role="img"
        aria-label={`Dos barras de costo con ${paso().piezas} de 3 pedazos sumados.`}
        viewBox={`0 0 ${lienzo()} ${FILA_BARRA * 2}`}
        class="h-auto w-full text-foreground"
      >
        <Fila o={() => paso().a} y={0} />
        <Fila o={() => paso().b} y={FILA_BARRA} />
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        De izquierda a derecha: construir, muy claro; fijo, medio; volumen, en
        oro. Las dos barras usan la misma escala.
      </p>
      <CampoDatos
        etiqueta="Millones de consultas al mes"
        inicial="100"
        accion="Sumar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "500", texto: "500" },
          { nombre: "1000", texto: "1000" },
        ]}
      />
    </Marco>
  );
}

const ALTO_PLANO = 250;
const IZQ = 6;
const ABAJO = 34;
const ARRIBA = 24;

function Plano(props: { paso: () => PasoPlano; ancho: () => number }) {
  const p = props.paso;
  const yMax = createMemo(
    () =>
      Math.max(...p().lineas.flatMap((l) => l.puntos.map((q) => q[1]))) * 1.05,
  );
  const xDe = (x: number) => IZQ + (x / p().xMax) * (props.ancho() - IZQ * 2);
  const yDe = (y: number) =>
    ALTO_PLANO - ABAJO - (y / yMax()) * (ALTO_PLANO - ABAJO - ARRIBA);
  const trazo = (k: number) => {
    const linea = p().lineas[k]!;
    const hasta = p().visible ?? p().xMax;
    return [
      ...linea.puntos.filter((q) => q[0] < hasta),
      [hasta, alturaEn(linea, hasta)] as const,
    ]
      .map(([x, y]) => `${xDe(x)},${yDe(y)}`)
      .join(" ");
  };
  const rotuloCruce = () => {
    const x = xDe(p().cruce!);
    return {
      x: Math.min(props.ancho() - 4, Math.max(4, x)),
      ancla: (x > props.ancho() / 2 ? "end" : "start") as "end" | "start",
    };
  };
  return (
    <svg
      role="img"
      aria-label={`Dos líneas de costo. ${p().cruce === undefined ? "Sin cruce marcado." : `Se cruzan en ${dec(p().cruce!)}.`}`}
      viewBox={`0 0 ${props.ancho()} ${ALTO_PLANO}`}
      class="h-auto w-full text-foreground"
    >
      <line
        x1={IZQ}
        x2={props.ancho() - IZQ}
        y1={ALTO_PLANO - ABAJO}
        y2={ALTO_PLANO - ABAJO}
        class="stroke-border"
      />
      <text
        x={IZQ}
        y={ALTO_PLANO - ABAJO + 15}
        class="fill-muted-foreground font-mono text-[12px]"
      >
        0
      </text>
      <text
        x={props.ancho() - IZQ}
        y={ALTO_PLANO - ABAJO + 15}
        text-anchor="end"
        class="fill-muted-foreground font-mono text-[12px]"
      >
        {cifra(p().xMax)}
      </text>
      <text
        x={props.ancho() / 2}
        y={ALTO_PLANO - 4}
        text-anchor="middle"
        class="fill-muted-foreground text-[12px]"
      >
        {p().ejeX}
      </text>
      <For each={p().marcas ?? []}>
        {(m) => (
          <g>
            <line
              x1={xDe(m.x)}
              x2={xDe(m.x)}
              y1={ARRIBA - 6}
              y2={ALTO_PLANO - ABAJO}
              stroke-dasharray="3 3"
              class="stroke-muted-foreground"
            />
            <text
              x={xDe(m.x)}
              y={12}
              text-anchor="middle"
              class="fill-foreground font-mono text-[12px]"
            >
              {cifra(m.x)}
            </text>
          </g>
        )}
      </For>
      <polyline
        points={trazo(0)}
        fill="none"
        stroke-width="2.5"
        stroke-dasharray="7 4"
        class="stroke-foreground"
      />
      <polyline
        points={trazo(1)}
        fill="none"
        stroke-width="2.5"
        class="stroke-gold"
      />
      <Show when={p().cruce !== undefined}>
        <circle
          cx={xDe(p().cruce!)}
          cy={yDe(alturaEn(p().lineas[0]!, p().cruce!))}
          r="7"
          fill="none"
          stroke-width="2"
          class="stroke-foreground"
        />
        <text
          x={rotuloCruce().x}
          y={yDe(alturaEn(p().lineas[0]!, p().cruce!)) - 14}
          text-anchor={rotuloCruce().ancla}
          class="fill-foreground font-mono text-[13px] font-semibold"
        >
          {dec(p().cruce!)}
        </text>
      </Show>
      <Show when={p().cursor !== undefined}>
        <g data-cinta>
          <For each={[0, 1]} keyed={false}>
            {(k) => (
              <Vuelo
                x={() => xDe(p().cursor!)}
                y={() => yDe(alturaEn(p().lineas[k()]!, p().cursor!))}
              >
                <circle
                  r="5"
                  class={k() === 0 ? "fill-foreground" : "fill-gold"}
                />
              </Vuelo>
            )}
          </For>
        </g>
      </Show>
    </svg>
  );
}

function Leyenda(props: { paso: () => PasoPlano }) {
  return (
    <p class="m-0 flex flex-wrap gap-x-4 gap-y-1 type-caption text-muted-foreground">
      <span>
        <span aria-hidden="true" class="font-mono text-foreground">
          - -
        </span>{" "}
        {props.paso().lineas[0]!.nombre}
      </span>
      <span>
        <span aria-hidden="true" class="font-mono text-gold">
          ——
        </span>{" "}
        {props.paso().lineas[1]!.nombre}
      </span>
    </p>
  );
}

const lecturas = (p: PasoPlano, valor: (k: number) => number) =>
  p.lineas.map((l, k) => (
    <Dato nombre={l.nombre} valor={cifra(Math.round(valor(k)))} />
  ));

const CODIGO_CRUCE = [
  "función cruce(a, b, meses):",
  "    pendiente ← meses × (a.por_millón − b.por_millón)",
  "    si pendiente = 0: devolver nada",
  "    distancia ← (b.construir + meses × b.fijo)",
  "              − (a.construir + meses × a.fijo)",
  "    devolver distancia / pendiente",
];

const CODIGO_MES = [
  "función mes_de_recuperar(a, b, volumen):",
  "    m ← 1",
  "    mientras costo(b, m, volumen) > costo(a, m, volumen):",
  "        m ← m + 1",
  "    devolver m",
];

const CODIGO_RANGO = [
  "para cada volumen en el rango:",
  "    calcular costo(a) y costo(b)",
  "    anotar quién gana",
  "si gana lo mismo en los tres: terminar",
  "si no: medir lo que más pesa",
];

interface Config {
  codigo: readonly string[];
  activas: readonly number[];
}

function PlanoConDatos(props: {
  inicial: () => PasoPlano[];
  config: Config;
  campo: (cargar: (p: PasoPlano[]) => void) => JSX.Element;
}) {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoPlano>(() => raiz, props.inicial);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const lineas = () =>
    props.config.codigo.map((texto, k) => ({
      texto,
      activa: !r.espera() && props.config.activas.includes(k),
    }));
  const altura = (k: number) => alturaEn(paso().lineas[k]!, paso().cursor ?? 0);
  return (
    <Marco fijar={(el) => (raiz = el)} raiz={() => raiz} r={r} codigo={lineas}>
      <Show when={paso().cursor !== undefined}>
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato nombre={paso().ejeX} valor={dec(paso().cursor!)} activa />
          {lecturas(paso(), altura)}
        </div>
      </Show>
      <Show when={paso().marcas}>
        <div class="flex flex-wrap items-stretch gap-2">
          <For each={paso().marcas}>
            {(m) => (
              <Dato nombre={`${m.nombre}, ${cifra(m.x)}`} valor={m.gana} />
            )}
          </For>
        </div>
      </Show>
      <Plano paso={paso} ancho={lienzo} />
      <Leyenda paso={paso} />
      <Show when={paso().ecuacion}>
        <ol class="m-0 flex list-none flex-col gap-1 rounded-2xl bg-(--glass) p-3 font-mono text-sm">
          <For each={paso().ecuacion}>{(l) => <li>{l}</li>}</For>
        </ol>
      </Show>
      {props.campo(r.cargar)}
    </Marco>
  );
}

function Cruce() {
  const [error, setError] = createSignal("");
  return (
    <PlanoConDatos
      inicial={() => pasosCruce(DIJKSTRA, PREPROCESAR, MESES)}
      config={{ codigo: CODIGO_CRUCE, activas: [1, 3, 5] }}
      campo={(cargar) => (
        <CampoDatos
          etiqueta="Construir, fijo y por millón de A, y luego de B"
          inicial="4000, 200, 5, 40000, 1200, 1"
          accion="Cruzar"
          error={error}
          alEnviar={(texto) => {
            const l = leerNumeros(texto, {
              min: 0,
              max: 1000000,
              largoMin: 6,
              largoMax: 6,
            });
            if (!l.ok) return setError(l.error);
            setError("");
            const [c1, f1, u1, c2, f2, u2] = l.valores as [
              number,
              number,
              number,
              number,
              number,
              number,
            ];
            cargar(
              pasosCruce(
                { nombre: "A", construir: c1, fijo: f1, unidad: u1 },
                { nombre: "B", construir: c2, fijo: f2, unidad: u2 },
                MESES,
              ),
            );
          }}
          ejemplos={[
            {
              nombre: "B cuesta el doble al mes",
              texto: "1000, 500, 5, 2000, 1000, 10",
            },
            {
              nombre: "Construir más barato",
              texto: "4000, 200, 5, 10000, 300, 2",
            },
          ]}
        />
      )}
    />
  );
}

function Amortiza() {
  const [error, setError] = createSignal("");
  return (
    <PlanoConDatos
      inicial={() => pasosAmortiza(DIJKSTRA, PREPROCESAR, 1000, MESES)}
      config={{ codigo: CODIGO_MES, activas: [2, 3] }}
      campo={(cargar) => (
        <CampoDatos
          etiqueta="Millones de consultas al mes"
          inicial="1000"
          accion="Acumular"
          error={error}
          alEnviar={(texto) => {
            const l = leerVolumen(texto);
            if (!l.ok) return setError(l.error);
            setError("");
            cargar(pasosAmortiza(DIJKSTRA, PREPROCESAR, l.valores[0]!, MESES));
          }}
          ejemplos={[
            { nombre: "600", texto: "600" },
            { nombre: "2000", texto: "2000" },
            { nombre: "100", texto: "100" },
          ]}
        />
      )}
    />
  );
}

function Supuestos() {
  const [error, setError] = createSignal("");
  return (
    <PlanoConDatos
      inicial={() => pasosSupuestos(DIJKSTRA, PREPROCESAR, MESES, 700)}
      config={{ codigo: CODIGO_CRUCE, activas: [3, 4, 5] }}
      campo={(cargar) => (
        <CampoDatos
          etiqueta="Fijo de Preprocesar al mes"
          inicial="700"
          accion="Probar"
          error={error}
          alEnviar={(texto) => {
            const l = leerNumeros(texto, {
              min: 0,
              max: 10000,
              largoMin: 1,
              largoMax: 1,
            });
            if (!l.ok) return setError(l.error);
            setError("");
            cargar(pasosSupuestos(DIJKSTRA, PREPROCESAR, MESES, l.valores[0]!));
          }}
          ejemplos={[
            { nombre: "1000", texto: "1000" },
            { nombre: "2400", texto: "2400" },
          ]}
        />
      )}
    />
  );
}

function Rango() {
  const [error, setError] = createSignal("");
  return (
    <PlanoConDatos
      inicial={() =>
        pasosRango(DIJKSTRA, PREPROCESAR, MESES, [200, 400, 700], 2)
      }
      config={{ codigo: CODIGO_RANGO, activas: [1, 2] }}
      campo={(cargar) => (
        <CampoDatos
          etiqueta="Pesimista, esperado, optimista y factor de horas"
          inicial="200, 400, 700, 2"
          accion="Pasar por la fórmula"
          error={error}
          alEnviar={(texto) => {
            const l = leerNumeros(texto, {
              min: 1,
              max: 5000,
              largoMin: 4,
              largoMax: 4,
            });
            if (!l.ok) return setError(l.error);
            const [p, e, o, f] = l.valores as [number, number, number, number];
            if (!(p <= e && e <= o))
              return setError(
                "Ordena el rango: pesimista, esperado, optimista.",
              );
            if (f > 5) return setError("Usa un factor de 1 a 5.");
            setError("");
            cargar(pasosRango(DIJKSTRA, PREPROCESAR, MESES, [p, e, o], f));
          }}
          ejemplos={[
            { nombre: "Tráfico alto", texto: "800, 1500, 3000, 1" },
            { nombre: "Equipo puntual", texto: "200, 400, 700, 1" },
          ]}
        />
      )}
    />
  );
}

const CODIGO_RESUMEN = [
  "exacto ← días × métricas × 1 GB",
  "resumen ← días × métricas × 12 KB",
  "si alguien factura con este número:",
  "    usar exacto",
  "si no:",
  "    usar resumen",
];

const ALTO_REJILLA = 150;

function Resumen() {
  let raiz: HTMLDivElement | undefined;
  const [semilla, setSemilla] = createSignal(1);
  const [datos, setDatos] = createSignal<readonly [number, number]>([90, 10]);
  const [error, setError] = createSignal("");
  const [factura, setFactura] = createSignal<boolean>();
  const medir = () => pasosResumen(datos()[0], datos()[1], semilla());
  const r = usarPasos<PasoResumen>(() => raiz, medir);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const m = () => paso().memoria;
  const dias = () => (m().resumenes === 1 ? 1 : datos()[0]);
  const metricas = () => (m().resumenes === 1 ? 1 : datos()[1]);
  const lineasRejilla = (partes: number, largo: number) =>
    largo / partes >= 3
      ? Array.from({ length: partes - 1 }, (_, k) => ((k + 1) * largo) / partes)
      : [];
  const lado = () => {
    const proporcion = m().resumenBytes / (m().exactoGb * 1e9) || 0;
    return Math.max(2, Math.sqrt(proporcion * lienzo() * ALTO_REJILLA));
  };
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 365,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setFactura(undefined);
    setDatos([l.valores[0]!, l.valores[1]!]);
    flush();
    r.cargar(medir());
  };
  const lineas = () =>
    CODIGO_RESUMEN.map((texto, k) => {
      const f = factura();
      const activa =
        paso().fase === "fin"
          ? f === undefined
            ? k === 2
            : f
              ? k === 3
              : k === 5
          : paso().fase === "inicio" || paso().fase === "total"
            ? k === 0 || k === 1
            : false;
      return { texto, activa: !r.espera() && activa };
    });

  return (
    <Marco fijar={(el) => (raiz = el)} raiz={() => raiz} r={r} codigo={lineas}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Exacto" valor={`${cifra(m().exactoGb)} GB`} />
        <Dato nombre="Resumen" valor={legibleBytes(m().resumenBytes)} activa />
        <Dato nombre="Exacto al mes" valor={cifra(m().costoExacto)} />
        <Dato nombre="Resumen al mes" valor={dec(m().costoResumen, 4)} />
      </div>
      <svg
        role="img"
        aria-label={`Rejilla de ${cifra(m().exactoGb)} tablas de 1 GB, con un punto dorado para el resumen, a la misma escala.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_REJILLA + 22}`}
        class="h-auto w-full text-foreground"
      >
        <text x={2} y={13} class="fill-foreground text-[13px] font-semibold">
          {dias()} × {metricas()} tablas de 1 GB
        </text>
        <rect
          x={1}
          y={22}
          width={Math.max(0, lienzo() - 2)}
          height={ALTO_REJILLA - 1}
          rx="6"
          stroke-width="1.5"
          class="escena-cubeta transition-all duration-500"
        />
        <For each={lineasRejilla(dias(), lienzo())}>
          {(x) => (
            <line
              x1={x}
              x2={x}
              y1={22}
              y2={21 + ALTO_REJILLA}
              class="stroke-border"
            />
          )}
        </For>
        <For each={lineasRejilla(metricas(), ALTO_REJILLA)}>
          {(y) => (
            <line
              x1={1}
              x2={lienzo() - 1}
              y1={22 + y}
              y2={22 + y}
              class="stroke-border"
            />
          )}
        </For>
        <rect x={8} y={30} width={lado()} height={lado()} class="fill-gold" />
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada casilla es una tabla exacta. El cuadro dorado es todo el resumen;
        se dibuja a 2 px porque a escala no se vería.
      </p>
      <Show when={paso().fase === "fin"}>
        <div
          role="group"
          aria-label="¿Alguien factura con este número?"
          class="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={factura() === false ? "true" : "false"}
            class={factura() === false ? PRINCIPAL : BOTON}
            onClick={() => setFactura(false)}
          >
            Nadie factura con él
          </button>
          <button
            type="button"
            aria-pressed={factura() === true ? "true" : "false"}
            class={factura() === true ? PRINCIPAL : BOTON}
            onClick={() => setFactura(true)}
          >
            Se factura con él
          </button>
        </div>
        <Show when={factura() !== undefined}>
          <p class="m-0 type-body font-semibold">
            {factura()
              ? `Gana el exacto, cueste lo que cueste: ${cifra(m().costoExacto)} al mes.`
              : "Gana el resumen. Lo que se paga es explicar que el número es aproximado."}
          </p>
        </Show>
      </Show>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class={BOTON}
          onClick={() => {
            setSemilla(semilla() + 1);
            setFactura(undefined);
            flush();
            r.cargar(medir());
          }}
        >
          Otros usuarios
        </button>
      </div>
      <CampoDatos
        etiqueta="Días de historia y métricas"
        inicial="90, 10"
        accion="Multiplicar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Un año, 2 métricas", texto: "365, 2" },
          { nombre: "Una semana, 1", texto: "7, 1" },
        ]}
      />
    </Marco>
  );
}

const CODIGO_DECISION = [
  "función decidir(a, b, meses, volumen):",
  "    anotar el problema con cifras",
  "    anotar las opciones, también no hacer nada",
  "    escribir costo(a) y costo(b) con sus supuestos",
  "    recomendar la más barata en este volumen",
  "    anotar cruce(a, b, meses): lo que la cambiaría",
];

function Apartado(props: {
  titulo: string;
  visible: boolean;
  children: JSX.Element;
}) {
  return (
    <section class="flex flex-col gap-1">
      <h3 class="m-0 type-label text-muted-foreground">{props.titulo}</h3>
      <Show
        when={props.visible}
        fallback={<p class="m-0 type-body text-muted-foreground">…</p>}
      >
        <div class="type-body">{props.children}</div>
      </Show>
    </section>
  );
}

function Decision() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoDecision>(
    () => raiz,
    () => pasosDecision(DIJKSTRA, PREPROCESAR, MESES, 100),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 5000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(
      pasosDecision(DIJKSTRA, PREPROCESAR, l.valores[1]!, l.valores[0]!),
    );
  };
  const lineas = () =>
    CODIGO_DECISION.map((texto, k) => ({
      texto,
      activa: !r.espera() && k === paso().partes,
    }));
  const fila = (o: Opcion) =>
    `${o.nombre}: ${cifra(o.construir)} + ${paso().meses} × (${cifra(o.fijo)} + ${cifra(o.unidad)} × ${cifra(paso().volumen)})`;

  return (
    <Marco fijar={(el) => (raiz = el)} raiz={() => raiz} r={r} codigo={lineas}>
      <article class="escena-estacion flex flex-col gap-3 rounded-2xl p-4">
        <Apartado titulo="El problema" visible={paso().partes >= 1}>
          Planificar rutas para {cifra(paso().volumen)} millones de consultas al
          mes durante {paso().meses} meses.
        </Apartado>
        <Apartado titulo="Las opciones" visible={paso().partes >= 2}>
          No hacer nada, seguir con Dijkstra o preprocesar el grafo.
        </Apartado>
        <Apartado titulo="El modelo" visible={paso().partes >= 3}>
          <span class="flex flex-col font-mono text-sm">
            <span>
              {fila(paso().a)} = {cifra(paso().totalA)}
            </span>
            <span>
              {fila(paso().b)} = {cifra(paso().totalB)}
            </span>
          </span>
        </Apartado>
        <Apartado titulo="La recomendación" visible={paso().partes >= 4}>
          <strong>{paso().gana}</strong>
        </Apartado>
        <Apartado titulo="Qué la haría cambiar" visible={paso().partes >= 5}>
          {paso().cambia}
        </Apartado>
      </article>
      <CampoDatos
        etiqueta="Volumen de hoy, en millones, y meses"
        inicial="100, 36"
        accion="Escribir la página"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "1000 millones, 36 meses", texto: "1000, 36" },
          { nombre: "1000 millones, 6 meses", texto: "1000, 6" },
        ]}
      />
    </Marco>
  );
}

const CAPITULOS = {
  suma: Suma,
  cruce: Cruce,
  amortiza: Amortiza,
  supuestos: Supuestos,
  rango: Rango,
  resumen: Resumen,
  decision: Decision,
};

export default function EscenaHorizonte(props: { capitulo: Capitulo }) {
  return <Dynamic component={CAPITULOS[props.capitulo]} />;
}
