/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  distanciaMaxima,
  trazarEscalera,
  trazarExtremos,
  type CarrilEscalera,
  type PasoEscalera,
} from "@lib/study/escenas/insercion";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

export type Capitulo = "extremos" | "cuenta" | "casi";

const ALTO = 196;
const BAJO = 24;

const INICIAL: Record<Capitulo, string> = {
  extremos: "6",
  cuenta: "5, 2, 4, 6, 1, 3",
  casi: "1, 2, 4, 3, 5, 7, 6, 8",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  extremos: [
    { nombre: "n = 4", texto: "4" },
    { nombre: "n = 10", texto: "10" },
  ],
  cuenta: [
    { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5, 6" },
    { nombre: "Al revés", texto: "6, 5, 4, 3, 2, 1" },
    { nombre: "El menor al final", texto: "2, 3, 4, 5, 6, 1" },
  ],
  casi: [
    { nombre: "Dos pares vecinos", texto: "2, 1, 3, 4, 6, 5, 7, 8" },
    { nombre: "Uno muy lejos", texto: "2, 3, 4, 5, 6, 7, 8, 1" },
    { nombre: "Cortos y revueltos", texto: "3, 2, 1, 6, 5, 4" },
  ],
};

interface Cuadro {
  x: number;
  y: number;
  ancho: number;
  alto: number;
  tipo: "desplaza" | "para" | "falta";
  vuelta: number;
}

function cuadros(c: CarrilEscalera, lienzo: number): Cuadro[] {
  const { n, vueltas } = c.conteo;
  const columna = Math.min(44, lienzo / Math.max(1, n - 1));
  const alto = Math.min(30, (ALTO - BAJO) / n);
  const x0 = (lienzo - columna * (n - 1)) / 2;
  return vueltas.flatMap((v, k) => {
    const x = x0 + k * columna + 2;
    const fila = (h: number) => ALTO - BAJO - (h + 1) * alto;
    const propios: Cuadro[] = Array.from(
      { length: v.desplazamientos },
      (_, h) => ({
        x,
        y: fila(h),
        ancho: columna - 4,
        alto: alto - 2,
        tipo: "desplaza",
        vuelta: k + 1,
      }),
    );
    propios.push({
      x,
      y: fila(v.desplazamientos),
      ancho: columna - 4,
      alto: alto - 2,
      tipo: v.llegoACero ? "falta" : "para",
      vuelta: k + 1,
    });
    return propios;
  });
}

function Carril(props: {
  carril: CarrilEscalera;
  hasta: () => number;
  lienzo: () => number;
}) {
  const lista = createMemo(() => cuadros(props.carril, props.lienzo()));
  const n = () => props.carril.conteo.n;
  const columna = () => Math.min(44, props.lienzo() / Math.max(1, n() - 1));
  const x0 = () => (props.lienzo() - columna() * (n() - 1)) / 2;
  const cuenta = createMemo(() =>
    props.carril.conteo.vueltas
      .slice(0, props.hasta())
      .reduce((s, v) => s + v.comparaciones, 0),
  );
  const corridos = createMemo(() =>
    props.carril.conteo.vueltas
      .slice(0, props.hasta())
      .reduce((s, v) => s + v.desplazamientos, 0),
  );
  return (
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <div class="flex flex-wrap items-baseline justify-between gap-x-2">
        <span class="type-label">{props.carril.nombre}</span>
        <span class="font-mono text-[13px] text-muted-foreground">
          {props.carril.a.join(" ")}
        </span>
      </div>
      <svg
        role="img"
        aria-label={`${props.carril.nombre}: ${cuenta()} comparaciones y ${corridos()} desplazamientos en ${props.hasta()} vueltas.`}
        viewBox={`0 0 ${props.lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <line
          x1={x0()}
          x2={x0() + columna() * (n() - 1)}
          y1={ALTO - BAJO}
          y2={ALTO - BAJO}
          stroke-width="1.5"
          class="stroke-border"
        />
        <For each={lista()}>
          {(q) => (
            <rect
              x={q.x}
              y={q.y}
              width={q.ancho}
              height={q.alto}
              rx="3"
              stroke-width="1.5"
              stroke-dasharray={q.tipo === "falta" ? "3 3" : undefined}
              class={`transition-opacity duration-300 motion-reduce:transition-none ${
                q.tipo === "desplaza"
                  ? "fill-gold stroke-gold"
                  : q.tipo === "para"
                    ? "fill-card stroke-foreground"
                    : "fill-transparent stroke-muted-foreground"
              } ${q.vuelta <= props.hasta() ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </For>
        <For each={props.carril.conteo.vueltas}>
          {(v, k) => (
            <text
              x={x0() + (k() + 0.5) * columna()}
              y={ALTO - 7}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {v.i}
            </text>
          )}
        </For>
      </svg>
      <p class="m-0 font-mono text-[13px]">
        {cuenta()} comparaciones · {corridos()} desplazados
      </p>
    </div>
  );
}

const CODIGO = [
  { texto: "función insercion(a):" },
  { texto: "    para i desde 1 hasta longitud(a) − 1:" },
  { texto: "        clave ← a[i]" },
  { texto: "        j ← i − 1" },
  { texto: "        mientras j ≥ 0 y a[j] > clave:  # un cuadro" },
  { texto: "            a[j + 1] ← a[j]  # dorado" },
  { texto: "            j ← j − 1" },
  { texto: "        a[j + 1] ← clave" },
];

function leer(capitulo: Capitulo, texto: string) {
  return capitulo === "extremos"
    ? leerNumeros(texto, { min: 2, max: 12, largoMin: 1, largoMax: 1 })
    : leerNumeros(texto, { largoMin: 2, largoMax: 10 });
}

function trazar(
  capitulo: Capitulo,
  valores: readonly number[],
): PasoEscalera[] {
  return capitulo === "extremos"
    ? trazarExtremos(valores[0]!)
    : trazarEscalera(valores);
}

export default function EscenaEscalera(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const primero = leer(props.capitulo, INICIAL[props.capitulo]);
  const r = usarPasos(
    () => raiz,
    () => trazar(props.capitulo, primero.ok ? primero.valores : [6]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const dos = () => paso().carriles.length > 1;
  const lado = () => dos() && ancho() >= 640;
  const lienzo = () => (lado() ? (ancho() - 56) / 2 : ancho() - 40);
  const hasta = () => (r.espera() ? paso().hasta - 1 : paso().hasta);
  const uno = () => paso().carriles[0]!;
  const enFin = () => r.i() === r.pasos().length - 1;

  const enviar = (texto: string) => {
    const l = leer(props.capitulo, texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(props.capitulo, l.valores));
  };
  const d = () => distanciaMaxima(uno().a);

  const lineas = () =>
    CODIGO.map((l, k) => ({
      texto: l.texto,
      activa: !r.espera() && !enFin() && paso().hasta > 0 && k === 4,
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={!dos()}>
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato nombre="Inversiones" valor={String(uno().conteo.inversiones)} />
          <Dato nombre="n − 1" valor={String(uno().conteo.n - 1)} />
          <Dato
            nombre="Llegaron a la posición 0"
            valor={String(uno().conteo.llegaronACero)}
          />
          <Show
            when={props.capitulo === "casi"}
            fallback={
              <Dato
                nombre="Comparaciones"
                valor={
                  enFin()
                    ? `${uno().conteo.inversiones} + ${uno().conteo.n - 1} − ${uno().conteo.llegaronACero} = ${uno().conteo.comparaciones}`
                    : "—"
                }
                activa={enFin()}
              />
            }
          >
            <Dato nombre="Más lejos de su sitio, d" valor={String(d())} />
            <Dato nombre="Tope n × d" valor={String(uno().conteo.n * d())} />
          </Show>
        </div>
      </Show>

      <div class="flex flex-col gap-4 sm:flex-row sm:gap-4">
        <For each={paso().carriles}>
          {(c) => <Carril carril={c} hasta={hasta} lienzo={lienzo} />}
        </For>
      </div>

      <ul class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 type-caption text-muted-foreground">
        <li class="flex items-center gap-1.5">
          <span
            class="inline-block size-3 rounded-sm bg-gold"
            aria-hidden="true"
          />
          Comparación verdadera: desplaza un valor
        </li>
        <li class="flex items-center gap-1.5">
          <span
            class="inline-block size-3 rounded-sm border border-foreground bg-card"
            aria-hidden="true"
          />
          Comparación falsa: detiene la clave
        </li>
        <li class="flex items-center gap-1.5">
          <span
            class="inline-block size-3 rounded-sm border border-dashed border-muted-foreground"
            aria-hidden="true"
          />
          No ocurre: la clave llegó a la posición 0
        </li>
      </ul>

      <CampoDatos
        etiqueta={
          props.capitulo === "extremos" ? "Tu n, de 2 a 12" : "Tu array"
        }
        inicial={INICIAL[props.capitulo]}
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[props.capitulo]}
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
