/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal } from "solid-js";
import {
  leerConObjetivo,
  num,
  trazarPosiciones,
  trazarPunteros,
  type FasePunteros,
  type PasoPunteros,
} from "@lib/study/escenas/hash-aplicado";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "recorrer" | "descarte" | "posiciones";

const CODIGO: { texto: string; fases?: readonly FasePunteros[] }[] = [
  { texto: "función dos_punteros(a, k):" },
  { texto: "    i ← 0", fases: ["inicio"] },
  { texto: "    j ← longitud(a) − 1", fases: ["inicio"] },
  { texto: "    mientras i < j:", fases: ["nada"] },
  { texto: "        s ← a[i] + a[j]", fases: ["mira"] },
  { texto: "        si s = k: devolver (i, j)", fases: ["halla"] },
  { texto: "        si s < k: i ← i + 1", fases: ["sube"] },
  { texto: "        si s > k: j ← j − 1", fases: ["baja"] },
  { texto: "    devolver nada", fases: ["nada"] },
];

const INICIAL: Record<Capitulo, string> = {
  recorrer: "1, 3, 4, 6, 8, 11 / 10",
  descarte: "1, 3, 4, 6, 8, 11 / 10",
  posiciones: "8, 3, 5, 1, 6 / 9",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  recorrer: [
    { nombre: "Sin par", texto: "1, 2, 4, 8 / 7" },
    { nombre: "Con negativos", texto: "-6, -1, 2, 5, 9 / 3" },
  ],
  descarte: [
    { nombre: "Sin ordenar", texto: "5, 1, 9, 2 / 10" },
    { nombre: "Sin par", texto: "1, 2, 4, 8 / 7" },
  ],
  posiciones: [{ nombre: "Con repetidos", texto: "6, 2, 6, 3 / 12" }],
};

const CELDA_MAX = 60;
const CINTA_Y = 18;
const CINTA_ALTO = 50;
const CASILLA_MAX = 46;
const CABEZA = 26;

function trazar(c: Capitulo, a: number[], k: number) {
  if (c === "posiciones") return trazarPosiciones(a, k);
  return trazarPunteros(a, k, { razones: c === "descarte" });
}

export default function EscenaPunteros(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const limites = { largoMin: 2, largoMax: 8 };
  const leer = (t: string) => leerConObjetivo(t, limites);
  const primero = leer(INICIAL[props.capitulo]);
  const r = usarPasos<PasoPunteros>(
    () => raiz,
    () =>
      primero.ok ? trazar(props.capitulo, primero.valores, primero.k) : [],
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().a.length;
  const celda = () => Math.min(CELDA_MAX, lienzo() / n());
  const xDe = (k: number) => (lienzo() - celda() * n()) / 2 + k * celda();
  const conCuadro = props.capitulo === "descarte";
  const fuera = (k: number) => paso().i >= 0 && (k < paso().i || k > paso().j);

  const piezas = () => {
    const p = paso();
    const dueño = p.origen ?? p.a.map((_, k) => k);
    return p.a
      .map((v, lugar) => ({ id: dueño[lugar]!, v, lugar }))
      .sort((x, y) => x.id - y.id);
  };

  const yCuadro = () => CINTA_Y + CINTA_ALTO + 62;
  const lado = () => Math.min(CASILLA_MAX, (lienzo() - CABEZA - 6) / n());
  const xCuadro = () => (lienzo() - CABEZA - lado() * n()) / 2 + CABEZA;
  const alto = () =>
    conCuadro
      ? yCuadro() + CABEZA + lado() * n() + 6
      : CINTA_Y + CINTA_ALTO + 56;
  const pares = () => {
    const a: { p: number; q: number }[] = [];
    for (let p = 0; p < n(); p++)
      for (let q = p + 1; q < n(); q++) a.push({ p, q });
    return a;
  };

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(props.capitulo, l.valores, l.k));
  };
  const lineas = () =>
    CODIGO.map((l) => ({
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
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={`Array de ${n()} valores. i en ${paso().i} y j en ${paso().j}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={Array.from({ length: n() }, (_, k) => k)}>
          {(k) => (
            <text
              x={xDe(k) + celda() / 2}
              y={12}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k}
            </text>
          )}
        </For>
        <For each={piezas().map((p) => p.id)}>
          {(id) => {
            const pieza = () => piezas().find((p) => p.id === id);
            const lugar = () => pieza()?.lugar ?? 0;
            const dentro = () => paso().par?.includes(lugar()) ?? false;
            return (
              <Vuelo x={() => xDe(lugar())} y={() => CINTA_Y}>
                <g
                  class={[
                    "transition-opacity duration-300",
                    fuera(lugar()) ? "opacity-30" : "",
                  ]}
                >
                  <rect
                    x={1.5}
                    width={celda() - 3}
                    height={CINTA_ALTO}
                    rx="8"
                    stroke-width="1.5"
                    data-foco={dentro() ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={celda() / 2}
                    y={paso().origen ? 20 : CINTA_ALTO / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[16px] font-semibold"
                  >
                    {num(pieza()?.v ?? 0)}
                  </text>
                  <Show when={paso().origen}>
                    <text
                      x={celda() / 2}
                      y={40}
                      text-anchor="middle"
                      class="fill-muted-foreground font-mono text-[12px]"
                    >
                      {id}
                    </text>
                  </Show>
                </g>
              </Vuelo>
            );
          }}
        </For>

        <g class={paso().i < 0 ? "opacity-0" : ""}>
          <Vuelo
            x={() => xDe(Math.max(0, paso().i)) + celda() / 2}
            y={() => CINTA_Y + CINTA_ALTO + 8}
          >
            <path d="M0 0 L7 12 L-7 12 Z" class="fill-gold" />
            <text
              x={paso().i === paso().j ? -9 : 0}
              y={30}
              text-anchor="middle"
              class="fill-foreground font-mono text-[15px] font-semibold"
            >
              i
            </text>
          </Vuelo>
          <Vuelo
            x={() => xDe(Math.max(0, paso().j)) + celda() / 2}
            y={() => CINTA_Y + CINTA_ALTO + 8}
          >
            <path d="M0 0 L7 12 L-7 12 Z" class="fill-foreground" />
            <text
              x={paso().i === paso().j ? 9 : 0}
              y={30}
              text-anchor="middle"
              class="fill-foreground font-mono text-[15px] font-semibold"
            >
              j
            </text>
          </Vuelo>
        </g>

        <Show when={conCuadro}>
          <For each={paso().a.map((v, k) => ({ v, k }))}>
            {(e) => (
              <g class="fill-muted-foreground font-mono text-[12px]">
                <text
                  x={xCuadro() + e.k * lado() + lado() / 2}
                  y={yCuadro() + 14}
                  text-anchor="middle"
                >
                  {num(e.v)}
                </text>
                <text
                  x={xCuadro() - 6}
                  y={yCuadro() + CABEZA + e.k * lado() + lado() / 2}
                  text-anchor="end"
                  dominant-baseline="central"
                >
                  {num(e.v)}
                </text>
              </g>
            )}
          </For>
          <For each={pares()}>
            {(c) => {
              const suma = () => paso().a[c.p]! + paso().a[c.q]!;
              const vivo = () => c.p >= paso().i && c.q <= paso().j;
              const mira = () => c.p === paso().i && c.q === paso().j;
              const x = () => xCuadro() + c.q * lado();
              const y = () => yCuadro() + CABEZA + c.p * lado();
              return (
                <g
                  class={[
                    "transition-opacity duration-300",
                    vivo() ? "" : "opacity-25",
                  ]}
                >
                  <rect
                    x={x() + 1.5}
                    y={y() + 1.5}
                    width={lado() - 3}
                    height={lado() - 3}
                    rx="6"
                    stroke-width={suma() === paso().k ? 2 : 1}
                    stroke-dasharray={suma() === paso().k ? "4 3" : undefined}
                    data-foco={mira() ? "" : undefined}
                    data-elegible={suma() === paso().k ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={x() + lado() / 2}
                    y={y() + lado() / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class={[
                      "fill-current font-mono text-[13px]",
                      suma() === paso().k ? "font-bold" : "",
                    ]}
                  >
                    {num(suma())}
                  </text>
                </g>
              );
            }}
          </For>
        </Show>
      </svg>

      <Show when={conCuadro}>
        <p class="m-0 type-caption text-muted-foreground">
          Cada casilla es un par: fila más columna. Las de borde punteado suman{" "}
          {paso().k}. Las apagadas ya quedaron descartadas.
        </p>
      </Show>
      <Show when={paso().origen}>
        <p class="m-0 type-caption text-muted-foreground">
          El número pequeño de cada celda es su posición en el array que te
          dieron.
        </p>
      </Show>

      <CampoDatos
        etiqueta="Valores / k"
        inicial={INICIAL[props.capitulo]}
        accion="Ejecutar"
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
