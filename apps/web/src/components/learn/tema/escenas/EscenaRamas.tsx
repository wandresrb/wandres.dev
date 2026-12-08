/** @jsxImportSource solid-js */
import { For, Show, batch, createMemo, createSignal } from "solid-js";
import {
  aTexto,
  crearEntrada,
  leerMochila,
  trazarRamas,
  type AristaRama,
  type Entrada,
} from "@lib/study/escenas/mochila";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Aparece, CLASE_RAIZ, MARGEN, NOTA } from "./mochila-partes";

export type Capitulo = "pasado" | "repetidos";

const CODIGO = [
  { texto: "función mejor(i, libres):", clave: "inicio" },
  { texto: "    si i = 0: devolver 0" },
  { texto: "    p ← peso del objeto i" },
  { texto: "    sin ← mejor(i − 1, libres)", clave: "decide" },
  { texto: "    si p > libres: devolver sin" },
  { texto: "    con ← valor de i + mejor(i − 1, libres − p)", clave: "decide" },
  { texto: "    devolver mayor(sin, con)", clave: "fin" },
];

const DE_DOS = crearEntrada(6, [
  [2, 3],
  [2, 4],
]);

const DE_TRES = crearEntrada(6, [
  [2, 3],
  [2, 4],
  [2, 5],
]);

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  pasado: [
    { nombre: "Tres pesos", texto: "7: 3 4, 1 2, 2 3" },
    { nombre: "Pesos distintos", texto: "9: 2 3, 3 4, 5 6" },
  ],
  repetidos: [
    { nombre: "Cuatro iguales", texto: "8: 2 1, 2 2, 2 3, 2 4" },
    { nombre: "Ninguna coincide", texto: "12: 1 1, 2 2, 4 3" },
    { nombre: "Poca capacidad", texto: "3: 1 1, 1 2, 2 3, 2 4" },
  ],
};

const INICIAL: Record<Capitulo, Entrada> = {
  pasado: DE_DOS,
  repetidos: DE_TRES,
};

const IZQUIERDA = 26;
const ARRIBA = 42;
const SALTO = 74;

export default function EscenaRamas(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [entrada, setEntrada] = createSignal(INICIAL[props.capitulo]);
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarRamas(entrada()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const lienzo = () => ancho() - 40;
  const W = () => entrada().W;
  const n = () => entrada().objetos.length;
  const util = () => lienzo() - IZQUIERDA - MARGEN - 12;
  const lado = () => Math.min(60, util() / W());
  const x0 = () => IZQUIERDA + 8 + (util() - lado() * W()) / 2;
  const xDe = (libres: number) => x0() + libres * lado();
  const yDe = (capa: number) => ARRIBA + capa * SALTO;
  const radio = () => Math.min(13, lado() / 2 - 0.5);
  const alto = () => yDe(n()) + 18;
  const ejes = createMemo(() => Array.from({ length: W() + 1 }, (_, k) => k));
  const capas = createMemo(() => Array.from({ length: n() + 1 }, (_, k) => k));
  const cada = () => (lado() >= 18 ? 1 : 2);
  const dorada = (a: AristaRama) => {
    const o = paso().oro;
    return o !== undefined && a.capa + 1 === o.capa && a.a === o.libres;
  };
  const enviar = (texto: string) => {
    const l = leerMochila(texto, { objetosMax: 4 });
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setEntrada(l.entrada);
      r.cargar(trazarRamas(l.entrada));
    });
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !oculto() && l.clave === paso().linea,
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Selecciones" valor={String(paso().caminos)} />
        <Dato
          nombre="Preguntas distintas"
          valor={String(paso().distintas)}
          activa={paso().distintas < paso().enArbol}
        />
        <Dato nombre="Puntos en el árbol" valor={String(paso().enArbol)} />
      </div>

      <svg
        role="img"
        aria-label={`Decisiones sobre un eje de kilos libres: ${paso().distintas} preguntas distintas y ${paso().enArbol} puntos en el árbol.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={ejes()}>
          {(k) => (
            <g>
              <line
                x1={xDe(k)}
                x2={xDe(k)}
                y1={22}
                y2={alto() - 12}
                stroke-dasharray="2 5"
                class="stroke-border"
              />
              <Show when={k % cada() === 0 || k === W()}>
                <text
                  x={xDe(k)}
                  y={14}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {k}
                </text>
              </Show>
            </g>
          )}
        </For>
        <For each={capas()}>
          {(k) => (
            <text
              x={4}
              y={yDe(k)}
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k}
            </text>
          )}
        </For>
        <For each={paso().aristas}>
          {(a) => (
            <Aparece>
              <line
                x1={xDe(a.de)}
                y1={yDe(a.capa)}
                x2={xDe(a.a)}
                y2={yDe(a.capa + 1)}
                stroke-width={dorada(a) ? 3 : 1.5}
                stroke-dasharray={a.lleva ? undefined : "5 4"}
                class={dorada(a) ? "stroke-gold" : "stroke-muted-foreground"}
              />
            </Aparece>
          )}
        </For>
        <For each={paso().nodos}>
          {(p) => {
            const oro = () =>
              paso().oro?.capa === p.capa && paso().oro?.libres === p.libres;
            return (
              <Aparece>
                <circle
                  cx={xDe(p.libres)}
                  cy={yDe(p.capa)}
                  r={radio()}
                  stroke-width={oro() ? 2.5 : 1.5}
                  data-foco={oro() ? "" : undefined}
                  data-elegible={p.veces > 1 ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xDe(p.libres)}
                  y={yDe(p.capa)}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {p.veces}
                </text>
              </Aparece>
            );
          }}
        </For>
      </svg>

      <p class={NOTA}>
        Arriba, kilos libres. A la izquierda, objetos decididos. Línea de
        puntos: no lo llevas. Línea llena: lo llevas. El número de cada punto
        dice cuántas selecciones llegan a él.
      </p>

      <CampoDatos
        etiqueta="Capacidad, dos puntos, y peso y valor de cada objeto"
        inicial={aTexto(INICIAL[props.capitulo])}
        accion="Dibujar"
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
