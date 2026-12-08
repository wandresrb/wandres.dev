/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  archivoDe,
  geometriaCinta,
  leerCinta,
  leerUnion,
  ordenarExterno,
  pasosCompleto,
  pasosCorridas,
  pasosInvariante,
  pasosMezcla,
  pasosReparto,
  pasosUnion,
  unirPorHash,
  type FaseCinta,
  type Lugar,
  type PasoCinta,
  type Tamanos,
  type TamanosUnion,
  type Tramo,
} from "@lib/study/escenas/datos-masivos";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  "corridas" | "mezcla" | "completo" | "invariante" | "reparto" | "union";

type Linea = { texto: string; fases?: readonly FaseCinta[] };

const ORDEN: Linea[] = [
  { texto: "función ordenar_externo(archivo, M, B):" },
  { texto: "    corridas ← []", fases: ["inicio"] },
  { texto: "    mientras queden registros:" },
  { texto: "        leer hasta M registros", fases: ["lee"] },
  { texto: "        ordenarlos en memoria", fases: ["ordena"] },
  { texto: "        escribirlos como una corrida", fases: ["escribe"] },
  { texto: "    k ← ⌊M / B⌋ − 1", fases: ["listas"] },
  { texto: "    mientras haya más de una corrida:", fases: ["atasco"] },
  { texto: "        nuevas ← []" },
  { texto: "        para cada grupo de k corridas seguidas:" },
  {
    texto: "            agregar a nuevas la mezcla del grupo",
    fases: ["grupo"],
  },
  { texto: "        corridas ← nuevas" },
  { texto: "    devolver corridas[0]", fases: ["fin"] },
];

const MEZCLA: Linea[] = [
  { texto: "función mezclar(grupo):" },
  { texto: "    cargar el primer bloque de cada corrida", fases: ["carga"] },
  { texto: "    mientras queden cabezas:" },
  { texto: "        x ← sacar la menor cabeza del heap", fases: ["saca"] },
  { texto: "        poner x en el bloque de salida", fases: ["saca"] },
  { texto: "        si el bloque de salida se llenó:" },
  { texto: "            escribirlo", fases: ["vuelca"] },
  { texto: "        si se vació el bloque de x:" },
  { texto: "            leer el siguiente de su corrida", fases: ["rellena"] },
  { texto: "    escribir lo que quede en la salida", fases: ["grupo"] },
];

const REPARTO: Linea[] = [
  { texto: "función repartir(archivo, k):" },
  { texto: "    para cada bloque del archivo:", fases: ["entra"] },
  { texto: "        para cada registro r del bloque:" },
  { texto: "            p ← hash(r.id) mod k", fases: ["reparte"] },
  { texto: "            poner r en el bloque de p", fases: ["reparte"] },
  { texto: "            si ese bloque se llenó:" },
  { texto: "                escribirlo en la partición p", fases: ["vuelca"] },
  { texto: "    escribir los bloques que queden", fases: ["repartido"] },
];

const UNION: Linea[] = [
  { texto: "función unir(particiones):" },
  { texto: "    para cada partición p:" },
  {
    texto: "        cargar los clientes de p en una tabla hash",
    fases: ["tabla", "desborde"],
  },
  { texto: "        para cada bloque de pedidos de p:", fases: ["sondea"] },
  { texto: "            buscar cada cliente en la tabla", fases: ["sondea"] },
  { texto: "            emitir los pares", fases: ["sondea", "fin"] },
];

const CODIGO: Record<Capitulo, Linea[]> = {
  corridas: ORDEN,
  mezcla: MEZCLA,
  completo: ORDEN,
  invariante: MEZCLA,
  reparto: REPARTO,
  union: UNION,
};

const DEL_TEXTO = "12, 3, 1";
const INICIAL: Record<Capitulo, string> = {
  corridas: DEL_TEXTO,
  mezcla: DEL_TEXTO,
  completo: DEL_TEXTO,
  invariante: DEL_TEXTO,
  reparto: "4, 6, 6, 2",
  union: "4, 6, 6, 2",
};

const ORDEN_EJEMPLOS = [
  { nombre: "Bloques de 2", texto: "14, 6, 2" },
  { nombre: "Más memoria", texto: "24, 8, 2" },
];
const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  corridas: ORDEN_EJEMPLOS,
  mezcla: ORDEN_EJEMPLOS,
  completo: [
    ...ORDEN_EJEMPLOS,
    { nombre: "Solo dos bloques de memoria", texto: "12, 4, 2" },
  ],
  invariante: ORDEN_EJEMPLOS,
  reparto: [
    { nombre: "Bloques de 1", texto: "4, 6, 3, 1" },
    { nombre: "Tres particiones", texto: "6, 8, 8, 2" },
  ],
  union: [
    { nombre: "Tres particiones", texto: "6, 8, 8, 2" },
    { nombre: "Más pedidos", texto: "4, 12, 6, 2" },
  ],
};

const ERROR: Partial<Record<Capitulo, string>> = {
  completo: "Mezclar de dos en dos, sin usar toda la memoria",
  invariante: "Saltarse el ordenamiento de las corridas",
  reparto: "Un hash malo: todo va a P0",
  union: "Un hash malo: todo va a P0",
};

const LEYENDA: Record<Capitulo, string> = {
  corridas: "Una línea bajo los registros marca cada corrida ya escrita.",
  mezcla: "e0, e1: bloques de entrada. sal: bloque de salida.",
  completo: "e0, e1…: bloques de entrada. sal: bloque de salida.",
  invariante: "La línea dorada marca las corridas que se están mezclando.",
  reparto: "ent: bloque de entrada. P0, P1…: un bloque por partición.",
  union: "tab: tabla hash. ped: bloque de pedidos.",
};

function trazar(
  c: Capitulo,
  texto: string,
  conError: boolean,
): PasoCinta[] | string {
  if (c === "reparto" || c === "union") {
    const l = leerUnion(texto);
    if (!l.ok) return l.error;
    return deUnion(c, l.union, conError);
  }
  const l = leerCinta(texto);
  if (!l.ok) return l.error;
  return deOrden(c, l.tamanos, conError);
}

function deUnion(c: Capitulo, t: TamanosUnion, conError: boolean) {
  const u = unirPorHash(t, { malHash: conError });
  return c === "reparto" ? pasosReparto(u) : pasosUnion(u);
}

function deOrden(c: Capitulo, t: Tamanos, conError: boolean) {
  const archivo = archivoDe(t.N);
  if (c === "corridas") return pasosCorridas(ordenarExterno(archivo, t));
  if (c === "mezcla") return pasosMezcla(ordenarExterno(archivo, t));
  if (c === "invariante")
    return pasosInvariante(
      ordenarExterno(archivo, t, { sinOrdenar: conError }),
    );
  return pasosCompleto(ordenarExterno(archivo, t, conError ? { k: 2 } : {}));
}

export default function EscenaExterno(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal("");
  const [conError, setConError] = createSignal(false);
  let texto = INICIAL[c];
  const r = usarPasos<PasoCinta>(
    () => raiz,
    () => trazar(c, texto, false) as PasoCinta[],
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const forma = createMemo(() => paso().forma);
  const largo = () => ancho() - 40;
  const g = createMemo(() => geometriaCinta(forma(), largo()));
  const ids = createMemo(() => forma().etiquetas.map((_, i) => i));
  const casillas = createMemo(() =>
    [
      { zona: "a" as const, n: forma().capacidadA / forma().B },
      { zona: "b" as const, n: forma().capacidadB / forma().B },
      { zona: "mem" as const, n: forma().marcos },
    ].flatMap((z) =>
      Array.from({ length: z.n }, (_, b) => ({ zona: z.zona, b })),
    ),
  );
  const union = c === "reparto" || c === "union";

  const pos = (id: number) => {
    const l: Lugar = paso().lugares[id] ?? { zona: "a", slot: 0 };
    return g().celda(l.zona, l.slot);
  };
  const aplicar = (nuevo: string, falla: boolean) => {
    const pasos = trazar(c, nuevo, falla);
    if (typeof pasos === "string") return setError(pasos);
    setError("");
    texto = nuevo;
    r.cargar(pasos);
  };

  const segmentos = (t: Tramo) => {
    const out: { x1: number; x2: number; y: number }[] = [];
    for (let s = t.desde; s < t.hasta; s += 1) {
      const { x, y } = g().celda(t.zona, s);
      const u = out.at(-1);
      if (u && u.y === y) u.x2 = x + g().c - 2;
      else out.push({ x1: x + 2, x2: x + g().c - 2, y });
    }
    return out;
  };

  const lineas = () =>
    CODIGO[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const total = () => paso().lecturas + paso().escrituras;
  const conFoco = (clave: string) => paso().focos.includes(clave);
  const marcado = (id: number) => paso().idSale === id;
  const cabeza = (id: number) => paso().idsCabeza.includes(id);
  const veredicto = () => {
    const f = paso().fase;
    if (f === "atasco" || f === "desborde") return "Se detiene aquí.";
    return undefined;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={c === "mezcla" || c === "invariante"}
          fallback={
            <Show
              when={union}
              fallback={
                <>
                  <Dato nombre="Lecturas" valor={String(paso().lecturas)} />
                  <Dato nombre="Escrituras" valor={String(paso().escrituras)} />
                  <Dato nombre="Corridas" valor={String(paso().corridas)} />
                  <Dato
                    nombre={c === "completo" ? "Pasada" : "Transferencias"}
                    valor={String(c === "completo" ? paso().pasada : total())}
                  />
                </>
              }
            >
              <Dato nombre="Lecturas" valor={String(paso().lecturas)} />
              <Dato nombre="Escrituras" valor={String(paso().escrituras)} />
              <Dato nombre="Particiones" valor={String(forma().marcos - 1)} />
              <Dato
                nombre="Pares unidos"
                valor={String(paso().pares?.length ?? 0)}
                activa={paso().fase === "sondea"}
              />
            </Show>
          }
        >
          <Dato nombre="Transferencias" valor={String(total())} />
          <Dato nombre="Cabezas" valor={paso().cabezas.join(", ") || "·"} />
          <Dato nombre="Último en salir" valor={paso().ultimo ?? "·"} />
          <Dato
            nombre="¿Salida ≤ cabezas?"
            valor={
              paso().cumple === undefined ? "·" : paso().cumple ? "Sí" : "No"
            }
            activa={paso().cumple === true}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Disco A, memoria y disco B. ${paso().lugares.filter((l) => l.zona === "mem").length} registros en memoria. ${total()} transferencias.`}
        viewBox={`0 0 ${largo()} ${g().alto}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={g().yA - 6} class="fill-muted-foreground text-[13px]">
          Disco A
        </text>
        <text x={0} y={g().yMem - 6} class="fill-muted-foreground text-[13px]">
          Memoria: {forma().marcos * forma().B} registros
        </text>
        <text x={0} y={g().yB - 6} class="fill-muted-foreground text-[13px]">
          Disco B
        </text>

        <For each={casillas()}>
          {(k) => {
            const caja = () => g().caja(k.zona, k.b);
            const clave = k.zona === "mem" ? `m:${k.b}` : `${k.zona}:${k.b}`;
            return (
              <g>
                <rect
                  x={caja().x}
                  y={caja().y}
                  width={caja().w}
                  height={g().c}
                  rx="6"
                  stroke-width="1.5"
                  data-foco={conFoco(clave) ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show when={k.zona === "mem" && paso().marcos[k.b]}>
                  <text
                    x={caja().x + 2}
                    y={caja().y - 5}
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {paso().marcos[k.b]}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>

        <For keyed={false} each={paso().tramos}>
          {(t) => (
            <For each={segmentos(t())}>
              {(s, i) => (
                <g>
                  <line
                    x1={s.x1}
                    x2={s.x2}
                    y1={s.y + g().c + 5}
                    y2={s.y + g().c + 5}
                    stroke-width="2.5"
                    stroke-linecap="round"
                    class={t().activo ? "stroke-gold" : "stroke-foreground/50"}
                  />
                  <Show when={t().nombre && i() === 0}>
                    <text
                      x={s.x1}
                      y={s.y + g().c + 20}
                      class="fill-muted-foreground font-mono text-[12px]"
                    >
                      {t().nombre}
                    </text>
                  </Show>
                </g>
              )}
            </For>
          )}
        </For>

        <For each={ids()}>
          {(id) => (
            <Vuelo x={() => pos(id).x} y={() => pos(id).y} class="pieza">
              <rect
                x={1}
                y={1}
                width={g().c - 2}
                height={g().c - 2}
                rx="5"
                stroke-width={cabeza(id) ? 2.5 : 1.5}
                class={
                  marcado(id)
                    ? "fill-gold/40 stroke-gold transition-colors duration-200"
                    : cabeza(id)
                      ? "fill-card stroke-foreground transition-colors duration-200"
                      : "fill-card stroke-border transition-colors duration-200"
                }
              />
              <text
                x={g().c / 2}
                y={g().c / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[13px] font-semibold"
              >
                {forma().etiquetas[id]}
              </text>
            </Vuelo>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">{LEYENDA[c]}</p>

      <Show when={ERROR[c]}>
        <label class="flex min-h-11 items-center gap-2 type-caption">
          <input
            type="checkbox"
            checked={conError()}
            onChange={(e) => {
              setConError(e.currentTarget.checked);
              aplicar(texto, e.currentTarget.checked);
            }}
          />
          {ERROR[c]}
        </label>
      </Show>

      <CampoDatos
        etiqueta={union ? "Clientes, pedidos, M, B" : "N, M, B"}
        inicial={INICIAL[c]}
        accion="Ejecutar"
        error={error}
        alEnviar={(t) => aplicar(t, conError())}
        ejemplos={EJEMPLOS[c]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={veredicto()}>
          <p class="m-0 type-body font-semibold">{veredicto()}</p>
        </Show>
      </Lateral>
    </div>
  );
}
