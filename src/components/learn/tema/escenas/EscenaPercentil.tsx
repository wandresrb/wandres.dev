/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { cifra } from "@lib/study/escenas/costo-total";
import { dec } from "@lib/study/escenas/streaming";
import {
  media,
  pasosCola,
  pasosFallo,
  pasosPaginas,
  percentil,
  type ModoFallo,
  type PasoCola,
  type PasoFallo,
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

export type Capitulo = "cola" | "paginas" | "fallos";

const ALTO_PANEL = 118;
const HUECO = 16;

function Panel(p: {
  nombre: string;
  valores: () => readonly number[];
  y: number;
  ancho: () => number;
  tope: () => number;
  paso: () => PasoCola;
  tono: string;
}) {
  const col = () => p.ancho() / p.valores().length;
  const rango = createMemo(() => {
    const orden = p
      .valores()
      .map((v, i) => [v, i] as const)
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const r = new Array<number>(orden.length);
    orden.forEach(([, i], k) => {
      r[i] = k;
    });
    return r;
  });
  const base = p.y + ALTO_PANEL;
  const n = () => p.valores().length;
  const tapada = (i: number) =>
    p.paso().tapado && rango()[i]! >= Math.floor(n() * 0.97);
  const alto = (v: number) => Math.max(1.5, (v / p.tope()) * (ALTO_PANEL - 20));
  const p99 = () => percentil(p.valores(), 99);
  const xP99 = () => (Math.ceil(0.99 * p.valores().length) - 0.5) * col();
  return (
    <g>
      <text
        x={2}
        y={p.y + 12}
        class="fill-foreground text-[13px] font-semibold"
      >
        {p.nombre}
      </text>
      <Show when={p.paso().percentil}>
        <text
          x={p.ancho() - 2}
          y={p.y + 12}
          text-anchor="end"
          class="fill-foreground font-mono text-[13px]"
        >
          p99 {cifra(p99())}
          {p.paso().maximo ? `, máx. ${cifra(Math.max(...p.valores()))}` : ""}
        </text>
        <line
          x1={xP99()}
          x2={xP99()}
          y1={p.y + 18}
          y2={base}
          stroke-width="1.5"
          stroke-dasharray="4 3"
          class="stroke-foreground"
        />
      </Show>
      <line x1={0} x2={p.ancho()} y1={base} y2={base} class="stroke-border" />
      <Show when={p.paso().tapado}>
        <rect
          x={Math.floor(n() * 0.97) * col()}
          y={p.y + 18}
          width={Math.max(0, p.ancho() - Math.floor(n() * 0.97) * col())}
          height={ALTO_PANEL - 18}
          rx="3"
          class="fill-muted-foreground/30"
        />
      </Show>
      <g data-cinta>
        <For keyed={false} each={p.valores()}>
          {(v, i) => (
            <Vuelo
              x={() => (p.paso().ordenado ? rango()[i]! : i) * col()}
              y={() => 0}
            >
              <Show when={i < p.paso().hasta && !tapada(i)}>
                <rect
                  x={0}
                  y={base - alto(v())}
                  width={Math.max(0.8, col() - 0.3)}
                  height={alto(v())}
                  class={p.tono}
                />
              </Show>
            </Vuelo>
          )}
        </For>
      </g>
    </g>
  );
}

function Cola() {
  let raiz: HTMLDivElement | undefined;
  const [n, setN] = createSignal(256);
  const [semilla, setSemilla] = createSignal(1);
  const [error, setError] = createSignal("");
  const medir = () => pasosCola(n(), semilla());
  const r = usarPasos<PasoCola>(() => raiz, medir);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const tope = createMemo(() => Math.max(...paso().tabla, ...paso().arbol));
  const uno = (v: number, si: boolean) => (si ? dec(v) : "?");
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 32,
      max: 512,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    flush();
    r.cargar(medir());
  };
  const otra = () => {
    setSemilla(semilla() + 1);
    flush();
    r.cargar(medir());
  };
  const lineas = () =>
    [
      "para cada clave:",
      "    costos.agregar(insertar en la tabla)",
      "    costos_árbol.agregar(insertar en el árbol)",
      "ordenar costos",
      "p99 ← costos[⌈0,99 × n⌉ − 1]",
    ].map((texto, k) => ({
      texto,
      activa:
        !r.espera() &&
        ((paso().fase === "corre" && (k === 1 || k === 2)) ||
          (paso().fase === "ordena" && k === 3) ||
          ((paso().fase === "cola" || paso().fase === "fin") && k === 4)),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Promedio tabla"
          valor={uno(media(paso().tabla), paso().medias)}
        />
        <Dato
          nombre="Promedio árbol"
          valor={uno(media(paso().arbol), paso().medias)}
        />
        <Dato
          nombre="p99 tabla"
          valor={uno(percentil(paso().tabla, 99), paso().percentil)}
          activa={paso().percentil}
        />
        <Dato
          nombre="p99 árbol"
          valor={uno(percentil(paso().arbol, 99), paso().percentil)}
        />
      </div>

      <svg
        role="img"
        aria-label={`Una barra por inserción, ${paso().ordenado ? "ordenadas de menor a mayor" : "en orden de llegada"}. ${paso().hasta} de ${paso().tabla.length} dibujadas.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_PANEL * 2 + HUECO}`}
        class="h-auto w-full text-foreground"
      >
        <Panel
          nombre="Tabla hash"
          valores={() => paso().tabla}
          y={0}
          ancho={lienzo}
          tope={tope}
          paso={paso}
          tono="fill-gold"
        />
        <Panel
          nombre="Árbol de búsqueda"
          valores={() => paso().arbol}
          y={ALTO_PANEL + HUECO}
          ancho={lienzo}
          tope={tope}
          paso={paso}
          tono="fill-foreground/60"
        />
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Los dos paneles usan la misma escala. Cada operación cuenta como una:
        mirar una clave o recolocarla.
      </p>

      <div class="flex flex-wrap gap-2">
        <button type="button" class={BOTON} onClick={otra}>
          Otras claves
        </button>
      </div>

      <CampoDatos
        etiqueta="Cuántas claves, de 32 a 512"
        inicial="256"
        accion="Insertar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "64", texto: "64" },
          { nombre: "512", texto: "512" },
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

const LADO_MAX = 40;

function Paginas() {
  let raiz: HTMLDivElement | undefined;
  const [semilla, setSemilla] = createSignal(1);
  const [propio, setPropio] = createSignal<number>();
  const [error, setError] = createSignal("");
  const medir = () => pasosPaginas(semilla(), propio());
  const r = usarPasos(() => raiz, medir);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const lado = () => Math.min(LADO_MAX, lienzo() / 10);
  const x0 = () => (lienzo() - lado() * 10) / 2;
  const tocadas = () => paso().muestra.filter((g) => g > 0).length;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 100,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setPropio(l.valores[0]!);
    r.cargar(medir());
  };
  const otra = () => {
    setSemilla(semilla() + 1);
    flush();
    r.cargar(medir());
  };
  const lineas = () =>
    [
      "para cada página:",
      "    para k peticiones:",
      "        elegir una petición de la tabla",
      "    si alguna fue lenta:",
      "        la página entera espera",
    ].map((texto, i) => ({ texto, activa: !r.espera() && i >= 3 }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Peticiones por página" valor={String(paso().k)} activa />
        <Dato
          nombre="Lentas entre las peticiones"
          valor={`${paso().lentas} de ${paso().n}`}
        />
        <Dato
          nombre="Páginas que esperan"
          valor={r.espera() ? "?" : `${dec(paso().fraccion * 100)} %`}
        />
      </div>

      <svg
        role="img"
        aria-label={`Cien páginas. ${r.espera() ? "Todavía sin servir." : `${tocadas()} se toparon con una petición lenta.`}`}
        viewBox={`0 0 ${lienzo()} ${lado() * 10}`}
        class="mx-auto h-auto w-full max-w-md text-foreground"
      >
        <For keyed={false} each={Array.from({ length: 100 }, (_, k) => k)}>
          {(k) => {
            const lenta = () => (paso().muestra[k()] ?? 0) > 0;
            const x = () => x0() + (k() % 10) * lado();
            const y = () => Math.floor(k() / 10) * lado();
            return (
              <g>
                <rect
                  x={x() + 2}
                  y={y() + 2}
                  width={Math.max(0, lado() - 4)}
                  height={Math.max(0, lado() - 4)}
                  rx="6"
                  stroke-width="1.5"
                  data-foco={lenta() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show when={lenta()}>
                  <text
                    x={x() + lado() / 2}
                    y={y() + lado() / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-foreground font-mono text-[14px] font-bold"
                  >
                    !
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Las 100 primeras de 10 000 páginas simuladas con los costos reales de la
        tabla. Con «!», las que esperaron por una petición lenta.
      </p>

      <div class="flex flex-wrap gap-2">
        <button type="button" class={BOTON} onClick={otra}>
          Otra tirada
        </button>
      </div>

      <CampoDatos
        etiqueta="Peticiones por página, de 1 a 100"
        inicial="10"
        accion="Servir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "5", texto: "5" },
          { nombre: "60", texto: "60" },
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

const MODOS: {
  id: ModoFallo;
  nombre: string;
  etiqueta: string;
  inicial: number;
  min: number;
  max: number;
  ejemplos: number[];
  codigo: string[];
  activa: number;
}[] = [
  {
    id: "ataque",
    nombre: "Hash fijo",
    etiqueta: "Claves del atacante, de 50 a 500",
    inicial: 300,
    min: 50,
    max: 500,
    ejemplos: [100, 500],
    codigo: [
      "función poner(t, clave):",
      "    c ← clave mod t.m  # siempre el mismo hash",
      "    recorrer t.cubetas[c]",
      "    agregar clave",
    ],
    activa: 2,
  },
  {
    id: "barrido",
    nombre: "Caché LRU",
    etiqueta: "Páginas del recorrido, de 10 a 200",
    inicial: 60,
    min: 10,
    max: 200,
    ejemplos: [20, 200],
    codigo: [
      "función pedir(página):",
      "    si está en la caché: costo 1",
      "    si no:",
      "        costo 100",
      "        echar la usada hace más tiempo",
    ],
    activa: 4,
  },
  {
    id: "noche",
    nombre: "Proceso nocturno",
    etiqueta: "Crecimiento por noche, en %, de 1 a 10",
    inicial: 3,
    min: 1,
    max: 10,
    ejemplos: [1, 6],
    codigo: [
      "cada noche:",
      "    datos ← datos × (1 + crecimiento)",
      "    ordenar(datos)",
      "    si no acabó antes de la mañana: falla",
    ],
    activa: 3,
  },
];

const ALTO_FALLO = 220;
const PIE = 4;

function BarrasFallo(p: { paso: () => PasoFallo; ancho: () => number }) {
  const v = () => p.paso().valores;
  const col = () => p.ancho() / v().length;
  const tope = () => Math.max(...v(), p.paso().limite ?? 0) * 1.05;
  const base = ALTO_FALLO - PIE;
  const y = (h: number) => base - (h / tope()) * (base - 24);
  return (
    <svg
      role="img"
      aria-label={`${p.paso().ejeY}: ${p.paso().hasta} de ${v().length} barras a la vista.`}
      viewBox={`0 0 ${p.ancho()} ${ALTO_FALLO}`}
      class="h-auto w-full text-foreground"
    >
      <text x={2} y={13} class="fill-muted-foreground text-[12px]">
        {p.paso().ejeY}
      </text>
      <text
        x={p.ancho() - 2}
        y={13}
        text-anchor="end"
        class="fill-muted-foreground font-mono text-[12px]"
      >
        máx. {dec(Math.max(...v().slice(0, p.paso().hasta)))}
      </text>
      <line x1={0} x2={p.ancho()} y1={base} y2={base} class="stroke-border" />
      <For keyed={false} each={v()}>
        {(h, i) => (
          <Show when={i < p.paso().hasta}>
            <rect
              x={i * col()}
              y={y(h())}
              width={Math.max(0.8, Math.min(col() - 0.3, 40))}
              height={Math.max(1.5, base - y(h()))}
              class={
                p.paso().frontera !== undefined && i >= p.paso().frontera!
                  ? "fill-gold"
                  : "fill-foreground/60"
              }
            />
          </Show>
        )}
      </For>
      <Show when={p.paso().frontera}>
        {(f) => (
          <line
            x1={f() * col()}
            x2={f() * col()}
            y1={20}
            y2={base}
            stroke-width="1.5"
            stroke-dasharray="4 3"
            class="stroke-foreground"
          />
        )}
      </Show>
      <Show when={p.paso().limite}>
        {(l) => (
          <>
            <line
              x1={0}
              x2={p.ancho()}
              y1={y(l())}
              y2={y(l())}
              stroke-width="1.5"
              stroke-dasharray="4 3"
              class="stroke-foreground"
            />
            <text
              x={2}
              y={y(l()) - 5}
              class="fill-foreground text-[12px] font-semibold"
            >
              {`Ventana: ${p.paso().nombreLimite}`}
            </text>
          </>
        )}
      </Show>
    </svg>
  );
}

function Fallos() {
  let raiz: HTMLDivElement | undefined;
  const [modo, setModo] = createSignal<ModoFallo>("ataque");
  const [error, setError] = createSignal("");
  const conf = () => MODOS.find((m) => m.id === modo())!;
  const r = usarPasos<PasoFallo>(
    () => raiz,
    () => pasosFallo("ataque", 300),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const elegir = (id: ModoFallo) => {
    setModo(id);
    flush();
    setError("");
    r.cargar(pasosFallo(id, conf().inicial));
  };
  const enviar = (texto: string) => {
    const c = conf();
    const l = leerNumeros(texto, {
      min: c.min,
      max: c.max,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(pasosFallo(c.id, l.valores[0]!));
  };
  const lineas = () =>
    conf().codigo.map((texto, k) => ({
      texto,
      activa: !r.espera() && k === conf().activa,
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Qué opción se rompe"
        class="flex flex-wrap gap-2"
      >
        <For each={MODOS}>
          {(o) => (
            <button
              type="button"
              aria-pressed={modo() === o.id ? "true" : "false"}
              class={modo() === o.id ? PRINCIPAL : BOTON}
              onClick={() => elegir(o.id)}
            >
              {o.nombre}
            </button>
          )}
        </For>
      </div>

      <BarrasFallo paso={paso} ancho={lienzo} />

      <Show when={conf()} keyed>
        {(c) => (
          <CampoDatos
            etiqueta={c.etiqueta}
            inicial={String(c.inicial)}
            accion="Provocar"
            error={error}
            alEnviar={enviar}
            ejemplos={c.ejemplos.map((v) => ({
              nombre: String(v),
              texto: String(v),
            }))}
          />
        )}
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

const CAPITULOS = { cola: Cola, paginas: Paginas, fallos: Fallos };

export default function EscenaPercentil(props: { capitulo: Capitulo }) {
  return <Dynamic component={CAPITULOS[props.capitulo]} />;
}
