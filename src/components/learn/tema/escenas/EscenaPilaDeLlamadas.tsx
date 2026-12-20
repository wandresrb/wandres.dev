/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  CODIGO_ACERCARSE,
  CODIGO_CUENTA,
  CODIGO_GLOBAL,
  CODIGO_SUMA,
  TOPE_DIBUJO,
  codigoDevolver,
  codigoEco,
  num,
  trazarCuenta,
  trazarDevolver,
  trazarEco,
  trazarGlobal,
  trazarSinAcercarse,
  trazarSuma,
  type LineaCodigo,
  type Marco,
  type PasoPila,
} from "@lib/study/escenas/recursion";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Selector, lineasDe } from "./rec-partes";

export type Capitulo =
  "suma" | "eco" | "devolver" | "no-baja" | "salta" | "global" | "cuenta";

type Eco = "ambas" | "antes" | "despues";
type Devolver = "sin" | "con";
type Salto = "mitad_mal" | "mitad";

const FORMAS: Record<
  Capitulo,
  {
    etiqueta: string;
    inicial: string;
    accion: string;
    ejemplos: { nombre: string; texto: string }[];
  }
> = {
  suma: {
    etiqueta: "Tu array",
    inicial: "4, 7, 2",
    accion: "Ejecutar",
    ejemplos: [
      { nombre: "Un valor", texto: "5" },
      { nombre: "Cinco valores", texto: "1, 2, 3, 4, 5" },
    ],
  },
  eco: {
    etiqueta: "n, de 1 a 5",
    inicial: "3",
    accion: "Ejecutar",
    ejemplos: [
      { nombre: "1", texto: "1" },
      { nombre: "5", texto: "5" },
    ],
  },
  devolver: {
    etiqueta: "Tu array",
    inicial: "4, 7, 2",
    accion: "Ejecutar",
    ejemplos: [{ nombre: "Un valor", texto: "5" }],
  },
  "no-baja": {
    etiqueta: "n, de 0 a 9",
    inicial: "4",
    accion: "Ejecutar",
    ejemplos: [{ nombre: "n = 0", texto: "0" }],
  },
  salta: {
    etiqueta: "n, de 0 a 9",
    inicial: "5",
    accion: "Ejecutar",
    ejemplos: [
      { nombre: "6", texto: "6" },
      { nombre: "7", texto: "7" },
    ],
  },
  global: {
    etiqueta: "Tu array",
    inicial: "4, 7, 2",
    accion: "Ejecutar",
    ejemplos: [{ nombre: "Dos valores", texto: "10, 5" }],
  },
  cuenta: {
    etiqueta: "Tu array",
    inicial: "3, 1, 3, 3",
    accion: "Ejecutar",
    ejemplos: [{ nombre: "Sin repetidos", texto: "1, 2, 3" }],
  },
};

const ALTO_MARCO = 46;
const ALTO_JUSTO = 30;
const HUECO = 6;
const PANEL = 104;

function Ficha(props: {
  marco: () => Marco | undefined;
  cima: () => boolean;
  lleno: () => boolean;
  ancho: () => number;
  alto: number;
}) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (el && !reducido())
      gsap.from(el, { y: -26, opacity: 0, duration: 0.35, ease: "power2.out" });
  });
  return (
    <g ref={el}>
      <rect
        width={props.ancho()}
        height={props.alto}
        rx="10"
        stroke-width="1.5"
        data-foco={props.cima() && !props.lleno() ? "" : undefined}
        class={
          props.lleno()
            ? "fill-destructive/15 stroke-destructive transition-colors duration-200"
            : "escena-cubeta transition-colors duration-200"
        }
      />
      <text
        x={12}
        y={props.alto / 2}
        dominant-baseline="central"
        class="fill-current font-mono text-[14px] font-semibold"
      >
        {props.marco()?.nombre}
        <tspan class="fill-muted-foreground font-normal">
          {" "}
          {props.marco()?.arg}
        </tspan>
      </text>
      <text
        x={props.ancho() - 12}
        y={props.alto / 2}
        text-anchor="end"
        dominant-baseline="central"
        class="fill-current font-mono text-[15px] font-semibold"
      >
        {props.marco()?.espera}
      </text>
    </g>
  );
}

function PanelArray(props: {
  a: () => readonly number[];
  marcos: () => readonly Marco[];
  ancho: () => number;
  x: () => number | undefined;
  elegir: ((v: number) => void) | undefined;
}) {
  const celda = () => Math.min(64, props.ancho() / (props.a().length + 1));
  const x0 = () => (props.ancho() - celda() * (props.a().length + 1)) / 2;
  const cima = () => props.marcos().at(-1)?.n;
  return (
    <g>
      <For each={[...props.a(), undefined]}>
        {(v, k) => (
          <g
            role={props.elegir && v !== undefined ? "button" : undefined}
            tabindex={props.elegir && v !== undefined ? 0 : undefined}
            aria-label={
              props.elegir && v !== undefined ? `Contar el ${v}` : undefined
            }
            class={
              props.elegir && v !== undefined
                ? "cursor-pointer focus-ring"
                : undefined
            }
            onClick={() => v !== undefined && props.elegir?.(v)}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && v !== undefined) {
                e.preventDefault();
                props.elegir?.(v);
              }
            }}
          >
            <rect
              x={x0() + k() * celda() + 2}
              y={22}
              width={celda() - 4}
              height={44}
              rx="9"
              stroke-width="1.5"
              stroke-dasharray={v === undefined ? "4 4" : undefined}
              data-foco={v !== undefined && v === props.x() ? "" : undefined}
              class="escena-cubeta transition-colors duration-200"
            />
            <text
              x={x0() + k() * celda() + celda() / 2}
              y={44}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[17px] font-semibold"
            >
              {v === undefined ? "fin" : num(v)}
            </text>
            <text
              x={x0() + k() * celda() + celda() / 2}
              y={14}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k()}
            </text>
          </g>
        )}
      </For>
      <For each={props.marcos().slice(0, -1)}>
        {(m) => (
          <circle
            cx={x0() + m.n * celda() + celda() / 2}
            cy={76}
            r="3"
            class="fill-muted-foreground"
          />
        )}
      </For>
      <Show when={cima() !== undefined}>
        <Vuelo x={() => x0() + cima()! * celda() + celda() / 2} y={() => 80}>
          <path d="M0 -8 L7 4 L-7 4 Z" class="fill-gold" />
          <text
            y={18}
            text-anchor="middle"
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            i
          </text>
        </Vuelo>
      </Show>
    </g>
  );
}

function PanelSalida(props: { paso: () => PasoPila; ancho: () => number }) {
  const celda = () => Math.min(44, props.ancho() / 10.5);
  const x0 = () => (props.ancho() - celda() * 10) / 2;
  return (
    <g>
      <text x={x0()} y={14} class="fill-muted-foreground text-[13px]">
        Lo que eco escribió
      </text>
      <For each={Array.from({ length: 10 })}>
        {(_, k) => (
          <rect
            x={x0() + k() * celda() + 2}
            y={24}
            width={celda() - 4}
            height={44}
            rx="8"
            stroke-width="1.5"
            data-foco={
              k() === props.paso().salida.length - 1 &&
              props.paso().fase === "escribe"
                ? ""
                : undefined
            }
            class="escena-cubeta transition-colors duration-200"
          />
        )}
      </For>
      <For each={props.paso().salida}>
        {(s, k) => (
          <g>
            <text
              x={x0() + k() * celda() + celda() / 2}
              y={46}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[18px] font-semibold"
            >
              {s.valor}
            </text>
            <text
              x={x0() + k() * celda() + celda() / 2}
              y={84}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[14px]"
            >
              {s.momento === "baja" ? "↓" : "↑"}
            </text>
          </g>
        )}
      </For>
    </g>
  );
}

function PanelRecta(props: {
  paso: () => PasoPila;
  ancho: () => number;
  inicial: () => number;
}) {
  const n = () => props.inicial();
  const izquierda = () => Math.min(-9, n() - 2 * (TOPE_DIBUJO - 1));
  const derecha = () => Math.max(n(), 3);
  const celda = () => (props.ancho() - 24) / (derecha() - izquierda());
  const xDe = (v: number) =>
    12 + (derecha() - Math.max(v, izquierda())) * celda();
  const cada = () => (celda() < 20 ? 2 : 1);
  const saltos = createMemo(() => props.paso().marcos.map((m) => m.n));
  const marcas = () =>
    Array.from(
      { length: derecha() - izquierda() + 1 },
      (_, k) => derecha() - k,
    );
  return (
    <g>
      <line
        x1={0}
        x2={props.ancho()}
        y1={70}
        y2={70}
        stroke-width="1.5"
        class="stroke-border"
      />
      <For each={marcas()}>
        {(v) => (
          <g>
            <line
              x1={xDe(v)}
              x2={xDe(v)}
              y1={v === 0 ? 58 : 65}
              y2={75}
              stroke-width={v === 0 ? 3 : 1.5}
              class={v === 0 ? "stroke-gold" : "stroke-border"}
            />
            <Show when={v % cada() === 0}>
              <text
                x={xDe(v)}
                y={92}
                text-anchor="middle"
                class={[
                  "font-mono text-[12px]",
                  v === 0
                    ? "fill-foreground font-semibold"
                    : "fill-muted-foreground",
                ]}
              >
                {num(v)}
              </text>
            </Show>
          </g>
        )}
      </For>
      <For each={saltos().slice(1)}>
        {(v, k) => {
          const desde = () => saltos()[k()]!;
          const d = () => {
            const [a, b] = [xDe(desde()), xDe(v)];
            if (a === b)
              return `M${a - 7} 66 C ${a - 18} 34, ${a + 18} 34, ${a + 7} 66`;
            return `M${a} 66 Q ${(a + b) / 2} ${66 - Math.abs(b - a) * 0.7} ${b} 66`;
          };
          return (
            <path d={d()} fill="none" stroke-width="1.5" class="stroke-gold" />
          );
        }}
      </For>
      <Show when={props.paso().marcos.at(-1)}>
        {(m) => (
          <Vuelo x={() => xDe(m().n)} y={() => 70}>
            <circle r="7" class="fill-gold" />
          </Vuelo>
        )}
      </Show>
    </g>
  );
}

export default function EscenaPilaDeLlamadas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  const forma = FORMAS[c];
  let raiz: HTMLDivElement | undefined;
  let chip: SVGGElement | undefined;
  const [error, setError] = createSignal("");
  const [eco, setEco] = createSignal<Eco>("ambas");
  const [conDevolver, setConDevolver] = createSignal<Devolver>("sin");
  const [salto, setSalto] = createSignal<Salto>("mitad_mal");
  const [x, setX] = createSignal(3);
  const [array, setArray] = createSignal<number[]>(
    c === "cuenta" ? [3, 1, 3, 3] : [4, 7, 2],
  );
  const [n, setN] = createSignal(c === "salta" ? 5 : c === "no-baja" ? 4 : 3);

  const correr = (preguntar: boolean): PasoPila[] => {
    if (c === "suma") return trazarSuma(array(), preguntar);
    if (c === "eco")
      return trazarEco(n(), eco() !== "despues", eco() !== "antes", preguntar);
    if (c === "devolver")
      return trazarDevolver(array(), conDevolver() === "con");
    if (c === "no-baja") return trazarSinAcercarse("cuenta_atras", n());
    if (c === "salta")
      return trazarSinAcercarse(
        salto(),
        n(),
        TOPE_DIBUJO,
        salto() === "mitad_mal",
      );
    if (c === "global") return trazarGlobal(array());
    return trazarCuenta(array(), x(), preguntar);
  };
  const r = usarPasos(
    () => raiz,
    () => correr(true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;
  const retener = () => Boolean(r.espera());

  const codigo = (): readonly LineaCodigo[] => {
    if (c === "suma") return CODIGO_SUMA;
    if (c === "eco") return codigoEco(eco() !== "despues", eco() !== "antes");
    if (c === "devolver") return codigoDevolver(conDevolver() === "con");
    if (c === "no-baja") return CODIGO_ACERCARSE.cuenta_atras;
    if (c === "salta") return CODIGO_ACERCARSE[salto()];
    if (c === "global") return CODIGO_GLOBAL;
    return CODIGO_CUENTA;
  };
  const lineas = () => {
    const todas = lineasDe(codigo(), paso().linea, retener());
    const visibles = paso().visibles;
    return visibles === undefined ? todas : todas.slice(0, visibles);
  };

  const conTope = c === "no-baja" || c === "salta";
  const huecos = createMemo(() =>
    conTope
      ? TOPE_DIBUJO
      : Math.max(1, ...r.pasos().map((p) => p.marcos.length)),
  );
  const altoMarco = () => (huecos() > 6 ? ALTO_JUSTO : ALTO_MARCO);
  const altoPila = () => huecos() * (altoMarco() + HUECO) + 30;
  const alto = () => PANEL + (conTope ? 20 : 0) + altoPila();
  const pisoY = () => alto() - 24;
  const yDe = (indice: number) =>
    pisoY() - (indice + 1) * (altoMarco() + HUECO);

  const ids = createMemo(() =>
    paso()
      .marcos.map((m) => m.id)
      .join(","),
  );
  const lista = createMemo(() => (ids() ? ids().split(",").map(Number) : []));
  const marco = (id: number) => paso().marcos.find((m) => m.id === id);
  const indice = (id: number) => paso().marcos.findIndex((m) => m.id === id);

  createEffect(
    () => paso().vuelo,
    (v) => {
      if (!chip || !v || reducido()) return;
      const destino = yDe(indice(v.hasta)) + altoMarco() / 2;
      gsap.killTweensOf(chip);
      gsap.fromTo(
        chip,
        { x: lienzo() - 44, y: destino - altoMarco() - HUECO, opacity: 1 },
        {
          y: destino,
          duration: 0.5,
          ease: "power2.in",
          onComplete: () => void gsap.to(chip!, { opacity: 0, duration: 0.15 }),
        },
      );
    },
  );

  const enviar = (texto: string) => {
    const unico = c === "eco" || c === "no-baja" || c === "salta";
    const l = unico
      ? leerNumeros(texto, {
          min: c === "eco" ? 1 : 0,
          max: c === "eco" ? 5 : 9,
          largoMin: 1,
          largoMax: 1,
        })
      : leerNumeros(texto, { largoMin: 1, largoMax: c === "cuenta" ? 5 : 6 });
    if (!l.ok) return setError(l.error);
    setError("");
    if (unico) setN(l.valores[0]!);
    else {
      setArray(l.valores);
      if (c === "cuenta") setX(l.valores[0]!);
    }
    r.cargar(correr(false));
  };
  const recargar = () => r.cargar(correr(false));

  const lleno = () => paso().desbordo;
  const etiqueta = () => {
    const m = paso().marcos;
    if (m.length === 0) return "La pila de llamadas está vacía.";
    const cima = m.at(-1)!;
    return `Pila con ${m.length} marcos. En la cima, ${cima.nombre} con ${cima.arg}${lleno() ? ". La pila se llenó." : "."}`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Marcos en la pila" valor={String(paso().marcos.length)} />
        <Dato nombre="Máximo a la vez" valor={String(paso().maximo)} />
        <Show when={c === "suma"}>
          <Dato
            nombre="Sumas hechas"
            valor={retener() ? "?" : String(paso().sumas)}
            activa={paso().fase === "recibe"}
          />
        </Show>
        <Show when={c === "global"}>
          <Dato
            nombre="acumulado, fuera de la pila"
            valor={num(paso().acumulado ?? 0)}
            activa={paso().fase === "acumula"}
          />
        </Show>
        <Show when={c === "cuenta"}>
          <Dato nombre="x" valor={num(x())} />
        </Show>
        <Show when={conTope}>
          <Dato
            nombre="n en la cima"
            valor={paso().marcos.at(-1) ? num(paso().marcos.at(-1)!.n) : "·"}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={etiqueta()}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={c === "eco"}>
          <PanelSalida paso={paso} ancho={lienzo} />
        </Show>
        <Show when={conTope}>
          <PanelRecta paso={paso} ancho={lienzo} inicial={n} />
        </Show>
        <Show
          when={
            c === "suma" || c === "devolver" || c === "global" || c === "cuenta"
          }
        >
          <PanelArray
            a={array}
            marcos={() => paso().marcos}
            ancho={lienzo}
            x={() => (c === "cuenta" ? x() : undefined)}
            elegir={
              c === "cuenta"
                ? (v) => {
                    setX(v);
                    flush();
                    recargar();
                  }
                : undefined
            }
          />
        </Show>

        <Show when={conTope}>
          <line
            x1={0}
            x2={lienzo()}
            y1={yDe(TOPE_DIBUJO - 1) - 2}
            y2={yDe(TOPE_DIBUJO - 1) - 2}
            stroke-width="1.5"
            stroke-dasharray="6 5"
            class="stroke-destructive"
          />
          <text
            x={lienzo()}
            y={yDe(TOPE_DIBUJO - 1) - 7}
            text-anchor="end"
            class="fill-muted-foreground text-[12px]"
          >
            Hasta aquí llega la pila
          </text>
        </Show>
        <line
          x1={0}
          x2={lienzo()}
          y1={pisoY() + 1}
          y2={pisoY() + 1}
          stroke-width="1.5"
          class="stroke-border"
        />
        <text x={0} y={pisoY() + 18} class="fill-muted-foreground text-[12px]">
          Fondo de la pila: la primera llamada
        </text>
        <For each={lista()}>
          {(id) => (
            <Vuelo x={() => 0} y={() => yDe(Math.max(0, indice(id)))}>
              <Ficha
                marco={() => marco(id)}
                cima={() => indice(id) === paso().marcos.length - 1}
                lleno={lleno}
                ancho={lienzo}
                alto={altoMarco()}
              />
            </Vuelo>
          )}
        </For>
        <g ref={chip} opacity="0">
          <rect
            x={-24}
            y={-14}
            width={48}
            height={28}
            rx="14"
            class="fill-gold"
          />
          <text
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-background font-mono text-[14px] font-semibold"
          >
            {paso().vuelo?.valor}
          </text>
        </g>
      </svg>

      <Show when={c === "eco"}>
        <Selector
          etiqueta="Dónde está escribir n"
          opciones={[
            { id: "ambas", nombre: "Antes y después" },
            { id: "antes", nombre: "Solo antes" },
            { id: "despues", nombre: "Solo después" },
          ]}
          valor={eco}
          alElegir={(v) => {
            setEco(v);
            flush();
            recargar();
          }}
        />
      </Show>
      <Show when={c === "devolver"}>
        <Selector
          etiqueta="La última línea"
          opciones={[
            { id: "sin", nombre: "Sin devolver" },
            { id: "con", nombre: "Con devolver" },
          ]}
          valor={conDevolver}
          alElegir={(v) => {
            setConDevolver(v);
            flush();
            recargar();
          }}
        />
      </Show>
      <Show when={c === "salta"}>
        <Selector
          etiqueta="El caso base"
          opciones={[
            { id: "mitad_mal", nombre: "si n = 0" },
            { id: "mitad", nombre: "si n ≤ 0" },
          ]}
          valor={salto}
          alElegir={(v) => {
            setSalto(v);
            flush();
            recargar();
          }}
        />
      </Show>
      <Show when={c === "cuenta"}>
        <p class="m-0 type-caption text-muted-foreground">
          Toca un valor del array para contarlo.
        </p>
      </Show>
      <Show when={c === "eco"}>
        <p class="m-0 type-caption text-muted-foreground">
          ↓ se escribió al bajar. ↑ se escribió al volver.
        </p>
      </Show>

      <CampoDatos
        etiqueta={forma.etiqueta}
        inicial={forma.inicial}
        accion={forma.accion}
        error={error}
        alEnviar={enviar}
        ejemplos={forma.ejemplos}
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
