/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
  untrack,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  inversiones,
  llavePar,
  trazarBorrado,
  trazarConteo,
  type PasoArcos,
} from "@lib/study/escenas/insercion";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { codigoInsercion } from "./insercion-tablero";

export type Capitulo = "contar" | "borrar";

const INICIAL = "5, 2, 4, 6, 1, 3";
const CELDA_MAX = 76;
const CIELO = 150;

const leer = (texto: string) =>
  leerNumeros(texto, { largoMin: 2, largoMax: 8 });

const curva = (x1: number, x2: number, base: number) => {
  const pico = Math.min(CIELO - 14, 26 + (x2 - x1) * 0.42);
  return `M${x1} ${base} Q${(x1 + x2) / 2} ${base - 2 * pico} ${x2} ${base}`;
};

function Arco(props: {
  x1: () => number;
  x2: () => number;
  base: number;
  viva: () => boolean;
  foco: () => boolean;
}) {
  let el: SVGPathElement | undefined;
  const t = untrack(() => ({ x1: props.x1(), x2: props.x2() }));
  const dibujar = () => el?.setAttribute("d", curva(t.x1, t.x2, props.base));
  createEffect(
    on(
      () => [props.x1(), props.x2()] as const,
      ([x1, x2], antes) => {
        gsap.killTweensOf(t);
        if (!antes || reducido()) {
          t.x1 = x1;
          t.x2 = x2;
          dibujar();
        } else
          gsap.to(t, {
            x1,
            x2,
            duration: 0.45,
            ease: "power2.inOut",
            onUpdate: dibujar,
          });
      },
    ),
  );
  onCleanup(() => gsap.killTweensOf(t));
  return (
    <path
      ref={el}
      d={curva(t.x1, t.x2, props.base)}
      fill="none"
      stroke-width={props.foco() ? 3.5 : 1.75}
      class={`transition-opacity duration-300 motion-reduce:transition-none ${
        props.foco() ? "stroke-gold" : "stroke-muted-foreground"
      } ${props.viva() ? "opacity-100" : "opacity-0"}`}
    />
  );
}

export default function EscenaArcos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const trazar = (a: readonly number[]) =>
    props.capitulo === "contar" ? trazarConteo(a) : trazarBorrado(a);
  const primero = leer(INICIAL);
  const r = usarPasos<PasoArcos>(
    () => raiz,
    () => trazar(primero.ok ? primero.valores : [2, 1]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().a.length;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / n()));
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const lado = () => Math.min(62, celda() - 4);
  const yFila = CIELO + 6;
  const posDe = (id: number) => paso().orden.indexOf(id);
  const centro = (id: number) => x0() + posDe(id) * celda() + celda() / 2;
  const ids = createMemo(() => paso().a.map((_, k) => k));
  const pares = createMemo(() =>
    inversiones(paso().a).map(([izq, der]) => ({ izq, der })),
  );
  const vivos = createMemo(
    () =>
      new Set(
        r.espera() && props.capitulo === "contar"
          ? r.pasos()[r.i() - 1]!.vivos
          : paso().vivos,
      ),
  );
  const total = () => pares().length;

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(l.valores));
  };
  const CODIGO_CONTAR = [
    { texto: "función contar(a):", fases: ["inicio"] },
    { texto: "    c ← 0" },
    { texto: "    para x desde 0 hasta longitud(a) − 2:", fases: ["mira"] },
    {
      texto: "        para y desde x + 1 hasta longitud(a) − 1:",
      fases: ["mira"],
    },
    { texto: "            si a[x] > a[y]:", fases: ["mira"] },
    { texto: "                c ← c + 1", fases: ["mira"] },
    { texto: "    devolver c", fases: ["fin"] },
  ];
  const CODIGO_BORRAR = codigoInsercion();
  const lineas = () =>
    (props.capitulo === "contar" ? CODIGO_CONTAR : CODIGO_BORRAR).map((l) => ({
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
        <Show
          when={props.capitulo === "borrar"}
          fallback={
            <>
              <Dato
                nombre="Mirando"
                valor={
                  paso().mirando === undefined
                    ? "—"
                    : `el ${paso().a[paso().mirando!]}`
                }
              />
              <Dato
                nombre="Inversiones halladas"
                valor={String(vivos().size)}
                activa
              />
            </>
          }
        >
          <Dato nombre="Arcos que quedan" valor={String(paso().vivos.length)} />
          <Dato
            nombre="Desplazamientos"
            valor={String(paso().hechos)}
            activa={paso().fase === "desplaza"}
          />
          <Dato
            nombre="Suma"
            valor={`${paso().vivos.length} + ${paso().hechos} = ${paso().vivos.length + paso().hechos}`}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Valores: ${paso()
          .orden.map((id) => paso().a[id])
          .join(", ")}. ${vivos().size} pares en orden equivocado.`}
        viewBox={`0 0 ${lienzo()} ${yFila + lado() + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For each={pares()}>
          {(par) => {
            const llave = llavePar(par.izq, par.der);
            return (
              <Arco
                x1={() => Math.min(centro(par.izq), centro(par.der))}
                x2={() => Math.max(centro(par.izq), centro(par.der))}
                base={yFila - 2}
                viva={() => vivos().has(llave)}
                foco={() => paso().foco === llave}
              />
            );
          }}
        </For>
        <For each={ids()}>
          {(id) => (
            <Vuelo x={() => x0() + posDe(id) * celda() + 2} y={() => yFila}>
              <rect
                width={celda() - 4}
                height={lado()}
                rx="10"
                stroke-width="1.5"
                data-foco={
                  paso().idClave === id || paso().mirando === id
                    ? ""
                    : undefined
                }
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={(celda() - 4) / 2}
                y={lado() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[18px] font-semibold"
              >
                {paso().a[id]}
              </text>
            </Vuelo>
          )}
        </For>
      </svg>

      <Show
        when={
          paso().fase === "fin" && total() > 0 && props.capitulo === "contar"
        }
      >
        <p class="m-0 font-mono text-[13px] text-muted-foreground">
          {pares()
            .map((p) => `(${paso().a[p.izq]},${paso().a[p.der]})`)
            .join(" ")}
        </p>
      </Show>

      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL}
        accion={props.capitulo === "contar" ? "Contar" : "Ejecutar"}
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5" },
          { nombre: "Al revés", texto: "5, 4, 3, 2, 1" },
          { nombre: "Casi ordenado", texto: "1, 2, 4, 3, 5, 7, 6, 8" },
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
