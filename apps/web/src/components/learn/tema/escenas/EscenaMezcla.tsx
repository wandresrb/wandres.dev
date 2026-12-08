/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  leerListas,
  lista,
  trazarInvarianteMezcla,
  trazarMezcla,
  trazarMontones,
  type Colocado,
  type Lado,
  type PasoMezcla,
  type VarianteMezcla,
} from "@lib/study/escenas/merge-sort";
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
  "montones" | "mezcla" | "turno" | "invariante" | "alterna" | "errores";

type Linea = { texto: string; activa?: (p: PasoMezcla) => boolean };

const en =
  (...fases: PasoMezcla["fase"][]) =>
  (p: PasoMezcla) =>
    fases.includes(p.fase);
const toma = (lado: Lado, fase: PasoMezcla["fase"]) => (p: PasoMezcla) =>
  p.fase === fase && p.toma === lado;

const CABEZA: Linea[] = [
  { texto: "función mezclar(izq, der):" },
  { texto: "    r ← array vacío", activa: en("inicio") },
  { texto: "    i ← 0", activa: en("inicio") },
  { texto: "    j ← 0", activa: en("inicio") },
  {
    texto: "    mientras i < longitud(izq) y j < longitud(der):",
    activa: en("compara"),
  },
  { texto: "        si der[j] < izq[i]:", activa: en("compara") },
  {
    texto: "            agregar der[j] al final de r",
    activa: toma("der", "toma"),
  },
  { texto: "            j ← j + 1", activa: toma("der", "toma") },
  { texto: "        si no:" },
  {
    texto: "            agregar izq[i] al final de r",
    activa: toma("izq", "toma"),
  },
  { texto: "            i ← i + 1", activa: toma("izq", "toma") },
];

const CODIGO: Linea[] = [
  ...CABEZA,
  {
    texto: "    agregar lo que quede de izq al final de r",
    activa: toma("izq", "resto"),
  },
  {
    texto: "    agregar lo que quede de der al final de r",
    activa: toma("der", "resto"),
  },
  { texto: "    devolver r", activa: en("fin") },
];

const CODIGO_SIN_RESTO: Linea[] = [
  ...CABEZA,
  { texto: "    # faltan las dos líneas del resto" },
  { texto: "    devolver r", activa: en("fin") },
];

const CODIGO_PEGAR: Linea[] = [
  { texto: "función mezclar(izq, der):" },
  { texto: "    r ← izq seguido de der  # error", activa: en("resto") },
  { texto: "    devolver r", activa: en("fin") },
];

const CODIGO_MONTONES: Linea[] = [
  {
    texto: "mientras queden hojas en los dos montones:",
    activa: en("compara"),
  },
  { texto: "    mirar las dos hojas de arriba", activa: en("compara") },
  { texto: "    pasar la más baja al montón final", activa: en("toma") },
  { texto: "pasar lo que quede, sin mirar", activa: en("resto") },
];

interface Fallo {
  id: string;
  nombre: string;
  variante: VarianteMezcla;
  datos: string;
}

const ERRORES: Fallo[] = [
  { id: "pegar", nombre: "Pegar", variante: "pegar", datos: "2 5 6; 1 3 4" },
  {
    id: "sin-resto",
    nombre: "No copiar el resto",
    variante: "sin-resto",
    datos: "2 5 6; 1 3 4",
  },
  {
    id: "sin-orden",
    nombre: "Listas sin ordenar",
    variante: "correcta",
    datos: "5 2 6; 1 3 4",
  },
];

const INICIAL: Record<Capitulo, string> = {
  montones: "2 5 6; 1 3 4",
  mezcla: "2 5 6; 1 3 4",
  turno: "1 4 9; 2 4 7",
  invariante: "2 5 6; 1 3 4",
  alterna: "3 27 38 43; 5 9 10 82",
  errores: "2 5 6; 1 3 4",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  montones: [
    { nombre: "Otras notas", texto: "4 7 9; 3 8" },
    { nombre: "Un montón gana", texto: "1 2 3; 7 8 9" },
  ],
  mezcla: [
    { nombre: "Largos distintos", texto: "7; 1 2 3 9" },
    { nombre: "Con empates", texto: "2 2 5; 2 3" },
  ],
  turno: [
    { nombre: "Con empates", texto: "2 2 5; 2 3" },
    { nombre: "Más largas", texto: "1 3 5 7 9; 2 4 6 8 10" },
  ],
  invariante: [{ nombre: "Con empates", texto: "2 2 5; 2 3" }],
  alterna: [
    { nombre: "Se alternan", texto: "3 27 38 43; 5 9 10 82" },
    { nombre: "Una tras otra", texto: "1 2 3 4; 5 6 7 8" },
  ],
  errores: [],
};

const ALTO_CELDA = 46;
const MANO = 34;
const CABECERA = 22;
const HOJA = 36;
const HUECO_HOJA = 4;

function trazar(
  c: Capitulo,
  izq: readonly number[],
  der: readonly number[],
  variante: VarianteMezcla,
): PasoMezcla[] {
  if (c === "montones") return trazarMontones(izq, der);
  if (c === "invariante") return trazarInvarianteMezcla(izq, der);
  if (c === "turno") return trazarMezcla(izq, der, { preguntar: "todas" });
  return trazarMezcla(izq, der, { variante });
}

export default function EscenaMezcla(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const capitulo = props.capitulo;
  const pilas = capitulo === "montones";
  const [error, setError] = createSignal("");
  const [fallo, setFallo] = createSignal<Fallo>(ERRORES[0]!);
  const variante = () =>
    capitulo === "errores" ? fallo().variante : "correcta";
  const permisivo = capitulo === "errores";
  const leer = (texto: string) => leerListas(texto, { ordenadas: !permisivo });
  const inicial = () => {
    const l = leer(INICIAL[capitulo]);
    return l.ok ? l : { izq: [1], der: [2] };
  };
  const r = usarPasos(
    () => raiz,
    () => {
      const { izq, der } = inicial();
      return trazar(capitulo, izq, der, variante());
    },
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const izq = () => paso().izq;
  const der = () => paso().der;
  const n = () => izq().length + der().length;

  const juntas = () => lienzo() >= 560;
  const celda = createMemo(() => {
    const porFila = juntas()
      ? (lienzo() - 32) / 2 / Math.max(izq().length, der().length)
      : lienzo() / Math.max(izq().length, der().length);
    return Math.min(58, lienzo() / n(), porFila);
  });
  const filas = createMemo(() => {
    const c = celda();
    const anchoDe = (largo: number) => largo * c;
    const mitad = lienzo() / 2;
    if (juntas()) {
      const y = CABECERA;
      return {
        izq: { x: (mitad - 16 - anchoDe(izq().length)) / 2, y },
        der: {
          x: mitad + 16 + (mitad - 16 - anchoDe(der().length)) / 2,
          y,
        },
        r: {
          x: (lienzo() - anchoDe(n())) / 2,
          y: y + ALTO_CELDA + MANO + CABECERA,
        },
      };
    }
    const salto = CABECERA + ALTO_CELDA + MANO;
    return {
      izq: { x: (lienzo() - anchoDe(izq().length)) / 2, y: CABECERA },
      der: {
        x: (lienzo() - anchoDe(der().length)) / 2,
        y: CABECERA + salto,
      },
      r: {
        x: (lienzo() - anchoDe(n())) / 2,
        y: CABECERA + 2 * salto,
      },
    };
  });
  const alto = () => filas().r.y + ALTO_CELDA + 14;

  const columna = (cual: 0 | 1 | 2) => (lienzo() * (cual * 2 + 1)) / 6;
  const anchoHoja = () => Math.min(104, lienzo() / 3 - 12);
  const yHoja = (k: number) => CABECERA + 8 + k * (HOJA + HUECO_HOJA);
  const altoPilas = () => yHoja(n()) + 4;

  const fichas = createMemo(() => {
    const a = izq();
    const b = der();
    return [
      ...a.map((valor, k): Colocado => ({ lado: "izq", k, valor })),
      ...b.map((valor, k): Colocado => ({ lado: "der", k, valor })),
    ];
  });
  const puesto = (f: Colocado) =>
    paso().r.findIndex((c) => c.lado === f.lado && c.k === f.k);
  const enFoco = (f: Colocado) => {
    const p = paso();
    if (p.fase === "compara")
      return (
        (f.lado === "izq" && f.k === p.i) || (f.lado === "der" && f.k === p.j)
      );
    if (p.fase !== "toma" && p.fase !== "resto") return false;
    return puesto(f) >= (r.pasos()[r.i() - 1]?.r.length ?? 0);
  };

  const lugar = (f: Colocado) => {
    const donde = puesto(f);
    if (pilas) {
      const x = (c: 0 | 1 | 2) => columna(c) - anchoHoja() / 2;
      return donde >= 0
        ? { x: x(1), y: yHoja(donde) }
        : { x: x(f.lado === "izq" ? 0 : 2), y: yHoja(f.k) };
    }
    const g = filas();
    return donde >= 0
      ? { x: g.r.x + donde * celda(), y: g.r.y }
      : { x: g[f.lado].x + f.k * celda(), y: g[f.lado].y };
  };

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(capitulo, l.izq, l.der, variante()));
  };
  const elegir = (e: Fallo) => {
    setFallo(e);
    setError("");
    const l = leer(e.datos);
    if (l.ok) r.cargar(trazar(capitulo, l.izq, l.der, e.variante));
  };

  const bloque = () => {
    if (pilas) return CODIGO_MONTONES;
    if (variante() === "pegar") return CODIGO_PEGAR;
    if (variante() === "sin-resto") return CODIGO_SIN_RESTO;
    return CODIGO;
  };
  const lineas = () =>
    bloque().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.activa?.(paso()) ?? false),
    }));

  const descripcion = () =>
    `izq ${lista(izq())}, der ${lista(der())}, r ${lista(paso().r.map((c) => c.valor))}.`;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={capitulo === "errores"}>
        <div
          role="group"
          aria-label="El error que provocas"
          class="flex flex-wrap gap-2"
        >
          <For each={ERRORES}>
            {(e) => (
              <button
                type="button"
                aria-pressed={fallo().id === e.id ? "true" : "false"}
                data-activa={fallo().id === e.id ? "" : undefined}
                class="escena-estacion min-h-11 flex-1 rounded-2xl px-3 py-2 text-sm whitespace-nowrap focus-ring"
                onClick={() => elegir(e)}
              >
                {e.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={capitulo === "invariante"}
          fallback={
            <Show
              when={pilas}
              fallback={
                <>
                  <Dato
                    nombre="Comparaciones"
                    valor={String(paso().comparaciones)}
                    activa={paso().fase === "compara"}
                  />
                  <Dato
                    nombre="En r"
                    valor={`${paso().r.length} de ${n()}`}
                    activa={paso().fase === "toma"}
                  />
                  <Show
                    when={capitulo === "errores"}
                    fallback={
                      <>
                        <Dato nombre="i" valor={String(paso().i)} />
                        <Dato nombre="j" valor={String(paso().j)} />
                      </>
                    }
                  >
                    <Dato
                      nombre="Sin colocar"
                      valor={String(paso().faltan.length)}
                      activa={paso().fase === "fin" && paso().faltan.length > 0}
                    />
                    <Dato
                      nombre="¿r en orden?"
                      valor={paso().ordenado ? "Sí" : "No"}
                      activa={!paso().ordenado}
                    />
                  </Show>
                </>
              }
            >
              <Dato nombre="Hojas colocadas" valor={String(paso().r.length)} />
              <Dato
                nombre="Hojas por colocar"
                valor={String(paso().faltan.length)}
              />
            </Show>
          }
        >
          <Dato
            nombre="Lo mayor de r"
            valor={paso().mayorR?.toString() ?? "r vacío"}
          />
          <Dato
            nombre="Lo menor que falta"
            valor={paso().menorFalta?.toString() ?? "nada"}
          />
          <Dato
            nombre="¿Frase cierta?"
            valor={paso().cumple ? "Sí" : "No"}
            activa={paso().cumple}
          />
          <Dato nombre="Parte" valor={paso().parte ?? ""} />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${lienzo()} ${pilas ? altoPilas() : alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Show
          when={!pilas}
          fallback={
            <For
              each={[
                { nombre: "Montón A", col: 0 as const },
                { nombre: "Montón final", col: 1 as const },
                { nombre: "Montón B", col: 2 as const },
              ]}
            >
              {(m) => (
                <text
                  x={columna(m.col)}
                  y={14}
                  text-anchor="middle"
                  class="fill-muted-foreground text-[13px]"
                >
                  {m.nombre}
                </text>
              )}
            </For>
          }
        >
          <For
            each={[
              { nombre: "izq", clave: "izq" as const, largo: izq },
              { nombre: "der", clave: "der" as const, largo: der },
              { nombre: "r", clave: "r" as const, largo: fichas },
            ]}
          >
            {(f) => (
              <g>
                <text
                  x={filas()[f.clave].x + 2}
                  y={filas()[f.clave].y - 8}
                  class="fill-muted-foreground font-mono text-[13px]"
                >
                  {f.nombre}
                </text>
                <For each={[...Array(f.largo().length).keys()]}>
                  {(k) => (
                    <rect
                      x={filas()[f.clave].x + k * celda() + 2}
                      y={filas()[f.clave].y}
                      width={celda() - 4}
                      height={ALTO_CELDA}
                      rx="10"
                      stroke-width="1"
                      stroke-dasharray="4 3"
                      class="fill-none stroke-border"
                    />
                  )}
                </For>
              </g>
            )}
          </For>
          <Show when={capitulo === "invariante" && paso().r.length > 0}>
            <rect
              x={filas().r.x + 2}
              y={filas().r.y + ALTO_CELDA + 5}
              width={Math.max(0, paso().r.length * celda() - 4)}
              height={7}
              rx="3.5"
              class="fill-gold transition-[width] duration-300 motion-reduce:transition-none"
            />
          </Show>
        </Show>

        <For each={fichas()}>
          {(f) => (
            <Vuelo x={() => lugar(f).x} y={() => lugar(f).y}>
              <rect
                x={pilas ? 0 : 2}
                width={pilas ? anchoHoja() : celda() - 4}
                height={pilas ? HOJA : ALTO_CELDA}
                rx={pilas ? 6 : 10}
                stroke-width="1.5"
                data-foco={enFoco(f) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={pilas ? anchoHoja() / 2 : celda() / 2}
                y={(pilas ? HOJA : ALTO_CELDA) / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[16px] font-semibold"
              >
                {f.valor}
              </text>
            </Vuelo>
          )}
        </For>

        <Show when={!pilas && variante() !== "pegar"}>
          <For
            each={[
              {
                nombre: "i",
                lado: "izq" as const,
                valor: () => paso().i,
                largo: () => izq().length,
              },
              {
                nombre: "j",
                lado: "der" as const,
                valor: () => paso().j,
                largo: () => der().length,
              },
            ]}
          >
            {(d) => (
              <Show when={d.valor() < d.largo()}>
                <Vuelo
                  x={() =>
                    filas()[d.lado].x + d.valor() * celda() + celda() / 2
                  }
                  y={() => filas()[d.lado].y + ALTO_CELDA + 12}
                >
                  <path d="M0 -6 L6 4 L-6 4 Z" class="fill-gold" />
                  <text
                    y={19}
                    text-anchor="middle"
                    class="fill-foreground font-mono text-[13px] font-semibold"
                  >
                    {d.nombre}
                  </text>
                </Vuelo>
              </Show>
            )}
          </For>
        </Show>
      </svg>

      <Show when={fallo()} keyed>
        {(e) => (
          <CampoDatos
            etiqueta="Tus dos listas, separadas por punto y coma"
            inicial={capitulo === "errores" ? e.datos : INICIAL[capitulo]}
            accion={pilas ? "Repartir" : "Mezclar"}
            error={error}
            alEnviar={enviar}
            ejemplos={EJEMPLOS[capitulo]}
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
