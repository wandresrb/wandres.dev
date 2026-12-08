/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type {
  CampoFoto,
  FotoObjeto,
  ReglaFoto,
} from "@lib/study/escenas/cpp-clases-e-invariantes";
import type { Caja } from "@lib/study/escenas/cpp-traza";
import { CajaObjeto, Mover } from "./cpp-memoria";

const W = 104;
const H = 66;
const HUECO = 8;
const PAD = 12;
const CABEZA = 30;

const caja = (c: CampoFoto, estado: Caja["estado"]): Caja => ({
  id: c.nombre,
  nombre: c.nombre,
  estado,
  ...(c.valor !== undefined && { valor: c.valor }),
  ...(c.foco && { foco: true }),
});

const ETIQUETA: Record<FotoObjeto["estado"], string> = {
  "sin-objeto": "todavía no hay objeto",
  naciendo: "naciendo",
  vivo: "vivo",
  "nunca-nacio": "nunca nació",
};

function Candado(props: { abierto: boolean }) {
  return (
    <path
      d={
        props.abierto
          ? "M2 7h9v7H2z M4 7V4a3 3 0 0 1 6 0"
          : "M2 7h9v7H2z M4 7V4a2.5 2.5 0 0 1 5 0v3"
      }
      fill="none"
      stroke="currentColor"
      stroke-width="1.3"
    />
  );
}

export function TableroObjeto(props: {
  foto: () => FotoObjeto;
  angosto: () => boolean;
}) {
  const f = props.foto;
  const ancho = () => (props.angosto() ? 340 : 640);
  const conMarco = () => f().locales.length > 0;
  const geom = createMemo(() => {
    const total = ancho();
    const angosto = props.angosto();
    const anchoObjeto =
      Math.max(1, f().campos.length, 2) * (W + HUECO) - HUECO + 2 * PAD;
    const locales = Math.max(f().locales.length, 3);
    const porFila = Math.max(
      1,
      Math.floor((total - 2 * PAD + HUECO) / (W + HUECO)),
    );
    const filasL = Math.ceil(locales / porFila) || 1;
    const altoMarco = CABEZA + filasL * (H + HUECO) - HUECO + PAD;
    const altoObjeto = CABEZA + H + PAD;
    const obj = {
      x: Math.max(0, (total - anchoObjeto) / 2),
      y: conMarco() || angosto ? 0 : 0,
      w: anchoObjeto,
      h: altoObjeto,
    };
    const marco = { x: 0, y: altoObjeto + 10, w: total, h: altoMarco };
    return { obj, marco, alto: altoObjeto + 10 + altoMarco, porFila };
  });
  const pos = (k: number) => ({
    x: geom().marco.x + PAD + (k % geom().porFila) * (W + HUECO),
    y: geom().marco.y + CABEZA + Math.floor(k / geom().porFila) * (H + HUECO),
  });
  const descripcion = () => {
    const c = f().campos.map(
      (x) => `${x.nombre} vale ${x.valor ?? "nada aún"}`,
    );
    return `${f().tipo}, ${ETIQUETA[f().estado]}, campos ${f().acceso === "private" ? "privados" : "públicos"}. ${c.join(", ")}.`;
  };
  return (
    <svg
      role="img"
      aria-label={descripcion()}
      viewBox={`0 0 ${ancho()} ${geom().alto}`}
      class="h-auto w-full text-foreground"
    >
      <rect
        x={geom().obj.x}
        y={geom().obj.y}
        width={geom().obj.w}
        height={geom().obj.h}
        rx="14"
        data-estado={f().estado}
        class="cpp-objeto"
      />
      <text
        x={geom().obj.x + PAD}
        y={geom().obj.y + 20}
        class="fill-current font-mono text-[12px] font-semibold"
      >
        {f().tipo}
      </text>
      <g
        transform={`translate(${geom().obj.x + geom().obj.w - 74} ${geom().obj.y + 8})`}
      >
        <Candado abierto={f().acceso === "public"} />
        <text x="16" y="13" class="fill-muted-foreground font-mono text-[11px]">
          {f().acceso}
        </text>
      </g>
      <Show
        when={f().campos.length}
        fallback={
          <text
            x={geom().obj.x + geom().obj.w / 2}
            y={geom().obj.y + CABEZA + 30}
            text-anchor="middle"
            class="fill-muted-foreground text-[13px]"
          >
            {ETIQUETA[f().estado]}
          </text>
        }
      >
        <For each={f().campos.map((c) => c.nombre)}>
          {(nombre, k) => {
            const c = () => f().campos.find((x) => x.nombre === nombre);
            return (
              <Show when={c()}>
                <Mover
                  x={geom().obj.x + PAD + k() * (W + HUECO)}
                  y={geom().obj.y + CABEZA}
                >
                  <CajaObjeto
                    caja={caja(
                      c()!,
                      c()!.valor === undefined ? "sin-construir" : "vivo",
                    )}
                    w={W}
                    h={H}
                  />
                </Mover>
              </Show>
            );
          }}
        </For>
      </Show>
      <rect
        x={geom().marco.x}
        y={geom().marco.y}
        width={geom().marco.w}
        height={geom().marco.h}
        rx="14"
        data-terminado={conMarco() ? undefined : ""}
        class="cpp-marco"
      />
      <text
        x={geom().marco.x + PAD}
        y={geom().marco.y + 20}
        class={`font-mono text-[12px] ${conMarco() ? "fill-current" : "fill-muted-foreground"}`}
      >
        {f().dentroDe ? `dentro de ${f().dentroDe}` : "fuera de la clase"}
      </text>
      <For each={f().locales.map((c) => c.nombre)}>
        {(nombre, k) => {
          const c = () => f().locales.find((x) => x.nombre === nombre);
          return (
            <Show when={c()}>
              <Mover x={pos(k()).x} y={pos(k()).y}>
                <CajaObjeto caja={caja(c()!, "vivo")} w={W} h={H} />
              </Mover>
            </Show>
          );
        }}
      </For>
    </svg>
  );
}

export function Reglas(props: { reglas: () => readonly ReglaFoto[] }) {
  return (
    <Show when={props.reglas().length}>
      <ul
        aria-label="Reglas de la clase"
        class="m-0 flex list-none flex-wrap gap-2 p-0"
      >
        <For each={props.reglas()}>
          {(r) => (
            <li
              data-rota={r.cumple ? undefined : ""}
              class="cpp-regla flex items-center gap-2 rounded-full px-3 py-1 type-body-sm"
            >
              <span aria-hidden="true">{r.cumple ? "✓" : "✕"}</span>
              <span>{r.texto}</span>
              <span class="sr-only">{r.cumple ? ": se cumple" : ": rota"}</span>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}
