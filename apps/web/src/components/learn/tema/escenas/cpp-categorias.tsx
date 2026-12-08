/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import type {
  Candidato,
  Categoria,
} from "@lib/study/escenas/cpp-categorias-de-valor";
import { Mover } from "./cpp-memoria";

const HOJAS: Record<Categoria, number> = {
  lvalue: 1 / 6,
  xvalue: 1 / 2,
  prvalue: 5 / 6,
};
const SOBRE: Record<Categoria, readonly ("glvalue" | "rvalue")[]> = {
  lvalue: ["glvalue"],
  xvalue: ["glvalue", "rvalue"],
  prvalue: ["rvalue"],
};
const Y_RAMA = 62;
const Y_HOJA = 124;
const ALTO = 34;
const FICHA_Y = 176;

function Nodo(props: {
  x: number;
  y: number;
  w: number;
  texto: string;
  sub?: string | undefined;
  activo: boolean;
}) {
  return (
    <g transform={`translate(${props.x - props.w / 2} ${props.y})`}>
      <rect
        width={props.w}
        height={ALTO}
        rx="10"
        data-activo={props.activo ? "" : undefined}
        class="cpp-nodo"
      />
      <text
        x={props.w / 2}
        y={props.sub ? 15 : 22}
        text-anchor="middle"
        class="fill-current font-mono text-[13px] font-semibold"
      >
        {props.texto}
      </text>
      <Show when={props.sub}>
        <text
          x={props.w / 2}
          y="28"
          text-anchor="middle"
          class="fill-muted-foreground text-[10px]"
        >
          {props.sub}
        </text>
      </Show>
    </g>
  );
}

export function ArbolCategorias(props: {
  angosto: () => boolean;
  expresion: () =>
    { codigo: string; tipo: string; categoria?: Categoria } | undefined;
}) {
  const W = () => (props.angosto() ? 340 : 640);
  const hoja = () => (props.angosto() ? 96 : 130);
  const rama = () => (props.angosto() ? 128 : 170);
  const cat = () => props.expresion()?.categoria;
  const xG = () => W() / 3;
  const xR = () => (2 * W()) / 3;
  const activa = (r: "glvalue" | "rvalue") =>
    Boolean(cat() && SOBRE[cat()!].includes(r));
  const ancho = () =>
    Math.min(W() - 8, (props.expresion()?.codigo.length ?? 0) * 8.2 + 28);
  const fichaX = () => {
    const c = cat();
    const centro = c ? W() * HOJAS[c] : W() / 2;
    return Math.min(W() - ancho() - 2, Math.max(2, centro - ancho() / 2));
  };
  const arista = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    activo: boolean,
  ) => (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      data-activo={activo ? "" : undefined}
      class="cpp-arista"
    />
  );
  return (
    <svg
      role="img"
      aria-label={
        props.expresion()
          ? `${props.expresion()!.codigo}, de tipo ${props.expresion()!.tipo}: ${cat() ?? "sin clasificar"}`
          : "Árbol de categorías de valor, sin expresión"
      }
      viewBox={`0 0 ${W()} ${FICHA_Y + 36}`}
      class="h-auto w-full text-foreground"
    >
      {arista(W() / 2, ALTO, xG(), Y_RAMA, activa("glvalue"))}
      {arista(W() / 2, ALTO, xR(), Y_RAMA, activa("rvalue"))}
      {arista(
        xG(),
        Y_RAMA + ALTO,
        W() * HOJAS.lvalue,
        Y_HOJA,
        cat() === "lvalue",
      )}
      {arista(
        xG(),
        Y_RAMA + ALTO,
        W() * HOJAS.xvalue,
        Y_HOJA,
        cat() === "xvalue",
      )}
      {arista(
        xR(),
        Y_RAMA + ALTO,
        W() * HOJAS.xvalue,
        Y_HOJA,
        cat() === "xvalue",
      )}
      {arista(
        xR(),
        Y_RAMA + ALTO,
        W() * HOJAS.prvalue,
        Y_HOJA,
        cat() === "prvalue",
      )}
      <Nodo x={W() / 2} y={0} w={hoja()} texto="expresión" activo={false} />
      <Nodo
        x={xG()}
        y={Y_RAMA}
        w={rama()}
        texto="glvalue"
        sub="tiene identidad"
        activo={activa("glvalue")}
      />
      <Nodo
        x={xR()}
        y={Y_RAMA}
        w={rama()}
        texto="rvalue"
        sub="se puede saquear"
        activo={activa("rvalue")}
      />
      <For each={Object.keys(HOJAS) as Categoria[]}>
        {(c) => (
          <Nodo
            x={W() * HOJAS[c]}
            y={Y_HOJA}
            w={hoja()}
            texto={c}
            activo={cat() === c}
          />
        )}
      </For>
      <Show when={props.expresion()}>
        <Mover x={fichaX()} y={FICHA_Y}>
          <rect width={ancho()} height="30" rx="10" class="cpp-ficha" />
          <text
            x={ancho() / 2}
            y="20"
            text-anchor="middle"
            class="fill-current font-mono text-[13px]"
            {...(props.expresion()!.codigo.length * 8 > ancho() - 12
              ? { textLength: ancho() - 12, lengthAdjust: "spacingAndGlyphs" }
              : {})}
          >
            {props.expresion()!.codigo}
          </text>
        </Mover>
      </Show>
    </svg>
  );
}

const ESTADO: Record<Candidato["estado"], string> = {
  "no-se-ata": "no se ata",
  viable: "se ata",
  gana: "gana",
};

export function Candidatos(props: { lista: () => readonly Candidato[] }) {
  return (
    <Show when={props.lista().length}>
      <ul
        aria-label="Sobrecargas"
        class="m-0 flex list-none flex-col gap-1.5 p-0"
      >
        <For each={props.lista()}>
          {(c) => (
            <li
              data-estado={c.estado}
              class="cpp-candidato flex flex-wrap items-baseline justify-between gap-x-3 rounded-xl px-3 py-1.5 type-body-sm"
            >
              <code class="font-mono">{c.firma}</code>
              <span class="type-caption no-underline">{ESTADO[c.estado]}</span>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}
