/** @jsxImportSource solid-js */
import { For, Show, batch, createMemo, createSignal } from "solid-js";
import {
  EMPIEZA_ANTES,
  MAS_CORTA,
  PEDIDOS,
  REGLAS_SALA,
  leerPedidos,
  nombres,
  solucionesPara,
  textoPedidos,
  trazarCanje,
  trazarRota,
  type PasoCanje,
  type Pedido,
  type ReglaSala,
} from "@lib/study/escenas/voraces";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Selector } from "./rec-partes";
import {
  Banda,
  CLASE_RAIZ,
  Eje,
  NOTA,
  escalaDe,
  horaFinal,
} from "./voraces-partes";

export type Capitulo = "uno" | "todos" | "rota";

type ReglaRota = Exclude<ReglaSala, "fin">;

type Linea = { texto: string; claves?: readonly string[] };

const CODIGO_CANJE: Linea[] = [
  { texto: "S ← una solución óptima cualquiera", claves: ["inicio"] },
  { texto: "para cada a que elige la regla:", claves: ["coincide"] },
  { texto: "    b ← el pedido de S en ese lugar", claves: ["mira"] },
  { texto: "    # a termina antes o a la vez que b", claves: ["compara"] },
  { texto: "    si a ≠ b: cambiar b por a en S", claves: ["cambia"] },
  { texto: "    # S sigue válida y del mismo tamaño", claves: ["cambia"] },
  { texto: "# al salir, S es lo elegido", claves: ["fin"] },
];

const CODIGO_ROTA: Linea[] = [
  { texto: "S ← una solución óptima cualquiera", claves: ["inicio"] },
  { texto: "a ← el pedido que elige la regla", claves: ["inicio"] },
  { texto: "b ← el primer pedido de S", claves: ["mira"] },
  { texto: "cambiar b por a en S", claves: ["fin"] },
  { texto: "# ¿nada choca?", claves: ["fin"] },
];

const REGLAS_ROTA: ReglaRota[] = ["corta", "inicio"];

const INICIALES: Record<ReglaRota, readonly Pedido[]> = {
  corta: MAS_CORTA,
  inicio: EMPIEZA_ANTES,
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  uno: [
    { nombre: "Cinco pedidos", texto: "0-3, 1-4, 3-6, 4-8, 6-9" },
    { nombre: "Tres seguidos", texto: "1-3, 2-4, 4-6, 5-7" },
  ],
  todos: [
    { nombre: "Cinco pedidos", texto: "0-3, 1-4, 3-6, 4-8, 6-9" },
    { nombre: "Tres seguidos", texto: "1-3, 2-4, 4-6, 5-7" },
  ],
  rota: [
    { nombre: "0-4, 3-5, 4-8", texto: textoPedidos(MAS_CORTA) },
    { nombre: "0-10, 1-2, 3-4", texto: textoPedidos(EMPIEZA_ANTES) },
  ],
};

const Y_REGLA = 62;
const Y_S = 136;
const Y_FUERA = 210;
const ALTO_BARRA = 44;
const ALTO = Y_FUERA + ALTO_BARRA + 10;
const DESFASE = 16;

function Carril(props: { y: number; titulo: string; lienzo: () => number }) {
  return (
    <g>
      <text x={16} y={props.y - 8} class="fill-muted-foreground text-[12px]">
        {props.titulo}
      </text>
      <rect
        x={12}
        y={props.y - 4}
        width={props.lienzo() - 24}
        height={ALTO_BARRA + 8}
        rx="10"
        stroke-width="1"
        class="fill-none stroke-border"
      />
    </g>
  );
}

function Barra(props: {
  p: Pedido;
  hora: () => number;
  foco?: () => boolean;
  fijo?: () => boolean;
  sale?: () => boolean;
}) {
  const ancho = () =>
    Math.max(12, (props.p.fin - props.p.inicio) * props.hora() - 2);
  return (
    <g>
      <rect
        width={ancho()}
        height={ALTO_BARRA}
        rx="8"
        stroke-width="1.5"
        stroke-dasharray={props.sale?.() ? "5 3" : undefined}
        data-foco={props.foco?.() ? "" : undefined}
        data-elegible={props.fijo?.() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={ancho() / 2}
        y={ancho() >= 48 ? 16 : ALTO_BARRA / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[14px] font-semibold"
      >
        {props.p.id}
      </text>
      <Show when={ancho() >= 48}>
        <text
          x={ancho() / 2}
          y={33}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-muted-foreground font-mono text-[11px]"
        >
          {props.p.inicio} a {props.p.fin}
        </text>
      </Show>
    </g>
  );
}

export default function EscenaIntercambio(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const rota = props.capitulo === "rota";
  const modo = props.capitulo === "uno" ? "uno" : "todos";
  const [regla, setRegla] = createSignal<ReglaRota>("corta");
  const [pedidos, setPedidos] = createSignal<readonly Pedido[]>(
    rota ? MAS_CORTA : PEDIDOS,
  );
  const [error, setError] = createSignal("");
  const soluciones = createMemo(() => (rota ? [] : solucionesPara(pedidos())));
  const [eleccion, setEleccion] = createSignal(0);
  const trazar = (p: readonly Pedido[], s: number, g: ReglaRota) =>
    rota ? trazarRota(p, g) : trazarCanje(p, solucionesPara(p)[s] ?? [], modo);
  const r = usarPasos<PasoCanje>(
    () => raiz,
    () => trazar(pedidos(), 0, regla()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const escala = escalaDe(lienzo, () => horaFinal(pedidos()));
  const de = (id: string) => pedidos().find((p) => p.id === id)!;
  const piezas = createMemo(() =>
    [...new Set(r.pasos().flatMap((p) => [...p.s, ...p.g]))].map(de),
  );

  const enviar = (texto: string) => {
    const l = leerPedidos(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setPedidos(l.pedidos);
      setEleccion(0);
      r.cargar(trazar(l.pedidos, 0, regla()));
    });
  };
  const elegirS = (k: number) =>
    batch(() => {
      setEleccion(k);
      r.cargar(trazar(pedidos(), k, regla()));
    });
  const elegirRegla = (nueva: ReglaRota) => {
    const datos = REGLAS_ROTA.some((g) => INICIALES[g] === pedidos())
      ? INICIALES[nueva]
      : pedidos();
    batch(() => {
      setRegla(nueva);
      setPedidos(datos);
      r.cargar(trazar(datos, 0, nueva));
    });
  };
  const lineas = () =>
    (rota ? CODIGO_ROTA : CODIGO_CANJE).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.claves?.includes(paso().linea) ?? false),
    }));
  const yDe = (id: string) => {
    if (paso().salidos.includes(id)) return Y_FUERA;
    if (!paso().s.includes(id)) return Y_REGLA;
    return paso().choque && id === paso().a ? Y_S - DESFASE : Y_S;
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Pedidos en S" valor={String(paso().s.length)} />
        <Dato
          nombre="¿S es válida?"
          valor={paso().valida ? "Sí" : "No"}
          activa={paso().linea === "cambia"}
        />
        <Show when={!rota}>
          <Dato
            nombre="Elegidos dentro de S"
            valor={`${paso().fijos} de ${paso().g.length}`}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`S contiene ${nombres(paso().s)}. ${paso().valida ? "Es válida." : "Tiene un choque."}`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <Eje escala={escala} y={18} alto={() => ALTO - 6} />
        <Carril y={Y_REGLA} titulo="La regla elige" lienzo={lienzo} />
        <Carril y={Y_S} titulo="S, una solución óptima" lienzo={lienzo} />
        <Carril y={Y_FUERA} titulo="Fuera de S" lienzo={lienzo} />

        <Show when={paso().hueco}>
          {(h) => (
            <rect
              x={escala.x(h()[0])}
              y={Y_REGLA - 4}
              width={Math.max(2, escala.x(h()[1]) - escala.x(h()[0]))}
              height={Y_S + ALTO_BARRA + 4 - (Y_REGLA - 4)}
              class="fill-gold/25"
            />
          )}
        </Show>

        <For each={paso().g}>
          {(id) => (
            <Show when={de(id)}>
              {(p) => (
                <g transform={`translate(${escala.x(p().inicio)} ${Y_REGLA})`}>
                  <Barra
                    p={p()}
                    hora={escala.hora}
                    foco={() => paso().a === id}
                  />
                </g>
              )}
            </Show>
          )}
        </For>

        <For each={piezas()}>
          {(p) => {
            const id = p.id;
            const enS = () => paso().s.includes(id);
            const sale = () => paso().salidos.includes(id);
            return (
              <Vuelo
                x={() => escala.x(p.inicio)}
                y={() => yDe(id)}
                class={`transition-opacity duration-300 ${enS() || sale() ? "" : "opacity-0"} ${sale() ? "opacity-60" : ""}`}
              >
                <Barra
                  p={p}
                  hora={escala.hora}
                  foco={() => paso().a === id && enS()}
                  fijo={() => paso().s.indexOf(id) < paso().fijos && enS()}
                  sale={() => paso().b === id}
                />
              </Vuelo>
            );
          }}
        </For>

        <Show when={paso().choque}>
          {(c) => (
            <Banda
              x={escala.x(c()[0])}
              ancho={escala.x(c()[1]) - escala.x(c()[0])}
              y={Y_S - DESFASE - 4}
              alto={ALTO_BARRA + DESFASE + 8}
            />
          )}
        </Show>
      </svg>

      <Show
        when={!rota}
        fallback={
          <Selector
            etiqueta="La regla que pruebas"
            opciones={REGLAS_ROTA.map((id) => ({
              id,
              nombre: REGLAS_SALA[id].boton,
            }))}
            valor={regla}
            alElegir={elegirRegla}
          />
        }
      >
        <p class={NOTA}>
          {modo === "todos"
            ? "La frase que no cambia: existe una solución óptima que contiene todo lo elegido hasta ahora."
            : "La franja dorada va del fin de a al fin de b: es el aire que deja el cambio."}
        </p>
        <Show when={soluciones().length > 1}>
          <Selector
            etiqueta="Elige la S de partida"
            opciones={soluciones().map((s, k) => ({
              id: String(k),
              nombre: s.join(", "),
            }))}
            valor={() => String(eleccion())}
            alElegir={(v) => elegirS(Number(v))}
          />
        </Show>
      </Show>

      <CampoDatos
        etiqueta="Pedidos: inicio-fin, separados por comas"
        inicial={textoPedidos(pedidos())}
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
