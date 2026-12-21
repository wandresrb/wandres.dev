/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import {
  ENTRADA_LECCION,
  JUICIOS,
  aTextoSuma,
  conMiles,
  correrSuma,
  juzgarPoda,
  leerSuma,
  trazarRamasSuma,
  trazarSuma,
  type EntradaSuma,
  type PasoSuma,
  type VersionPoda,
} from "@lib/study/escenas/vuelta-atras";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { ArbolBusqueda, BotonOpcion } from "./vuelta-atras-partes";

export type Capitulo = "llamadas" | "versiones" | "refuerzo" | "entrada";

interface Linea {
  texto: string;
  clave?: string;
}

function codigo(v: VersionPoda): Linea[] {
  const lineas: Linea[] = [
    { texto: "función f(pos, suma):", clave: "llamada" },
    { texto: "    llamadas ← llamadas + 1", clave: "llamada" },
    { texto: "    si suma = objetivo:", clave: "exito" },
    { texto: "        soluciones ← soluciones + 1", clave: "exito" },
  ];
  if (v === "cota")
    lineas.push({
      texto: "    si suma + lo_que_queda(pos) < objetivo: devolver",
      clave: "poda",
    });
  lineas.push({
    texto: "    para i desde pos hasta n − 1:",
    ...(v === "b" ? { clave: "poda" } : {}),
  });
  if (v === "b") {
    lineas.push({ texto: "        f(i + 1, suma + a[i])  # sin poda" });
    return lineas;
  }
  const signo = v === "c" ? "<" : "≤";
  lineas.push({
    texto: `        si suma + a[i] ${signo} objetivo:  # la poda`,
    clave: "poda",
  });
  lineas.push({ texto: "            f(i + 1, suma + a[i])" });
  if (v === "ordenada" || v === "cota")
    lineas.push({ texto: "        si no: terminar el bucle", clave: "poda" });
  return lineas;
}

const NOMBRES: Partial<Record<VersionPoda, { titulo: string; nota: string }>> =
  {
    a: { titulo: "Con ≤", nota: "suma + a[i] ≤ objetivo" },
    b: { titulo: "Sin poda", nota: "mira solo si suma = objetivo" },
    c: { titulo: "Con <", nota: "suma + a[i] < objetivo" },
    ordenada: {
      titulo: "Termina el bucle",
      nota: "ordenados, para al primero que se pasa",
    },
    cota: {
      titulo: "Mira lo que queda",
      nota: "además, abandona si ni todo alcanza",
    },
  };

const VERSIONES: Partial<Record<Capitulo, readonly VersionPoda[]>> = {
  versiones: ["a", "b", "c"],
  refuerzo: ["a", "ordenada", "cota"],
};

const ordenada = (e: EntradaSuma): EntradaSuma => ({
  ...e,
  numeros: [...e.numeros].sort((x, y) => x - y),
});

const POCO: EntradaSuma = { numeros: [9, 2, 14, 3, 7, 1], objetivo: 10 };
const REFUERZO = ordenada(POCO);

const INICIAL: Record<Capitulo, EntradaSuma> = {
  llamadas: ENTRADA_LECCION,
  versiones: ENTRADA_LECCION,
  refuerzo: REFUERZO,
  entrada: POCO,
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  llamadas: [
    { nombre: "Cinco números", texto: "2, 3, 5, 7, 8 : 10" },
    { nombre: "Ninguna solución", texto: "4, 6, 8 : 5" },
  ],
  versiones: [
    { nombre: "Cinco números", texto: "2, 3, 5, 7, 8 : 10" },
    { nombre: "Objetivo enorme", texto: "1, 2, 3, 4 : 50" },
  ],
  refuerzo: [
    { nombre: "Números grandes", texto: "1, 2, 3, 7, 9, 14 : 10" },
    { nombre: "Objetivo alto", texto: "5, 6, 7, 8, 9, 10 : 40" },
  ],
  entrada: [
    { nombre: "Corta pronto", texto: "9, 2, 14, 3, 7, 1 : 10" },
    { nombre: "No corta nada", texto: "1, 2, 3, 4, 5, 6 : 30" },
  ],
};

const CHIP = 44;
const HUECO = 6;
const MARGEN = 8;
const ALTO_CHIP = 40;
const Y_BARRA = 66;
const ALTO_BARRA = 14;
const ALTO_MEDIDA = 106;
const RODEO = 50;

function pasosDe(c: Capitulo, e: EntradaSuma, v: VersionPoda): PasoSuma[] {
  if (c === "entrada") return trazarRamasSuma(e);
  if (c === "llamadas") return trazarSuma(e, "a", true);
  if (c === "versiones") return trazarSuma(e, v, true);
  return trazarSuma(e, v);
}

export default function EscenaSuma(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let marco: HTMLDivElement | undefined;
  const versiones = VERSIONES[c];
  const [entrada, setEntrada] = createSignal(INICIAL[c]);
  const [version, setVersion] = createSignal<VersionPoda>("a");
  const [corridas, setCorridas] = createSignal<ReadonlySet<VersionPoda>>(
    new Set(),
  );
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => pasosDe(c, INICIAL[c], "a"),
  );
  const ancho = usarAncho(() => marco);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());

  createEffect(
    () =>
      paso().fase !== "fin" || corridas().has(version())
        ? undefined
        : [...corridas(), version()],
    (next) => {
      if (next) setCorridas(new Set(next));
    },
  );

  const nodoActual = createMemo(() =>
    paso().nodos.find((n) => n.id === paso().actual),
  );
  const elegidas = () => new Set(nodoActual()?.ruta ?? []);
  const lado = createMemo(() =>
    Math.min(
      CHIP,
      (ancho() - 2 * MARGEN - HUECO * (paso().numeros.length - 1)) /
        paso().numeros.length,
    ),
  );
  const x0 = () =>
    (ancho() -
      lado() * paso().numeros.length -
      HUECO * (paso().numeros.length - 1)) /
    2;
  const xChip = (k: number) => x0() + k * (lado() + HUECO);
  const escala = () => Math.max(paso().objetivo * 1.3, paso().suma * 1.05);
  const pxSuma = (v: number) =>
    MARGEN + (v / escala()) * (ancho() - 2 * MARGEN);
  const pasada = () => paso().suma > paso().objetivo;
  const anclaObjetivo = () => {
    const x = pxSuma(paso().objetivo);
    return x > ancho() - RODEO ? "end" : x < RODEO ? "start" : "middle";
  };

  const enviar = (texto: string) => {
    const l = leerSuma(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    const e = c === "refuerzo" ? ordenada(l.entrada) : l.entrada;
    setEntrada(e);
    setCorridas(new Set<VersionPoda>());
    r.cargar(pasosDe(c, e, version()));
  };
  const elegir = (v: VersionPoda) => {
    setVersion(v);
    r.cargar(pasosDe(c, entrada(), v));
  };
  const lineas = () =>
    codigo(version()).map((l) => ({
      texto: l.texto,
      activa:
        !oculto() && l.clave !== undefined && paso().lineas.includes(l.clave),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Llamadas"
          valor={`${conMiles(paso().llamadasHechas)} de ${conMiles(paso().posibles)}`}
          activa={paso().fase === "fin"}
        />
        <Show
          when={c === "refuerzo"}
          fallback={<Dato nombre="Suma" valor={String(paso().suma)} />}
        >
          <Dato nombre="Comprobaciones" valor={String(paso().comprobaciones)} />
        </Show>
        <Dato
          nombre="Soluciones"
          valor={String(paso().soluciones)}
          activa={paso().suma === paso().objetivo}
        />
      </div>

      <div ref={marco} class="flex w-full min-w-0 flex-col gap-3">
        <svg
          role="img"
          aria-label={`Números ${paso().numeros.join(", ")}. Suma ${paso().suma} de un objetivo de ${paso().objetivo}.`}
          viewBox={`0 0 ${ancho()} ${ALTO_MEDIDA}`}
          class="block h-auto w-full text-foreground"
        >
          <For keyed={false} each={paso().numeros}>
            {(v, k) => {
              const elegido = () => elegidas().has(k);
              return (
                <g
                  class={[
                    "transition-opacity duration-200",
                    k < paso().pos && !elegido() ? "opacity-40" : "",
                  ]}
                >
                  <rect
                    x={xChip(k)}
                    y={2}
                    width={lado()}
                    height={ALTO_CHIP}
                    rx="10"
                    stroke-width="1.5"
                    data-foco={elegido() ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={xChip(k) + lado() / 2}
                    y={2 + ALTO_CHIP / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[16px] font-semibold"
                  >
                    {v()}
                  </text>
                </g>
              );
            }}
          </For>
          <rect
            x={MARGEN}
            y={Y_BARRA}
            width={ancho() - 2 * MARGEN}
            height={ALTO_BARRA}
            rx="4"
            class="escena-cubeta"
          />
          <rect
            x={MARGEN}
            y={Y_BARRA}
            width={Math.max(0, pxSuma(paso().suma) - MARGEN)}
            height={ALTO_BARRA}
            rx="4"
            class={[
              "transition-[width] duration-300",
              pasada() ? "fill-destructive" : "fill-gold",
            ]}
          />
          <line
            x1={pxSuma(paso().objetivo)}
            x2={pxSuma(paso().objetivo)}
            y1={Y_BARRA - 6}
            y2={Y_BARRA + ALTO_BARRA + 6}
            stroke-width="2"
            class="stroke-foreground"
          />
          <text
            x={pxSuma(paso().objetivo)}
            y={Y_BARRA + ALTO_BARRA + 20}
            text-anchor={anclaObjetivo()}
            class="fill-foreground font-mono text-[12px]"
          >
            objetivo {paso().objetivo}
          </text>
        </svg>

        <ArbolBusqueda
          nodos={() => paso().nodos}
          vistos={() => paso().vistos}
          actual={() => paso().actual}
          ancho={ancho}
          descripcion={() =>
            `Árbol de llamadas: ${paso().llamadasHechas} hechas de ${paso().posibles} posibles, ${paso().soluciones} soluciones.`
          }
        />
      </div>

      <p class="m-0 type-caption text-muted-foreground">
        Cada círculo es una llamada y dice su suma. Una cruz es un número que no
        entró; el doble círculo, una solución.
      </p>

      <Show when={versiones}>
        {(lista) => (
          <div
            role="group"
            aria-label="Versiones de la poda"
            class="flex flex-wrap gap-2"
          >
            <For each={lista()}>
              {(v) => {
                const nombre = NOMBRES[v]!;
                const corrida = () =>
                  corridas().has(v) ? correrSuma(entrada(), v) : undefined;
                return (
                  <BotonOpcion
                    activa={version() === v}
                    alElegir={() => elegir(v)}
                  >
                    <span class="type-label">{nombre.titulo}</span>
                    <span class="type-caption text-muted-foreground">
                      {nombre.nota}
                    </span>
                    <Show
                      when={corrida()}
                      keyed
                      fallback={
                        <span class="type-caption text-muted-foreground">
                          Sin correr
                        </span>
                      }
                    >
                      {(k) => (
                        <>
                          <span class="type-caption font-semibold">
                            {k.soluciones.length} soluciones,{" "}
                            {k.llamadas.length} llamadas
                          </span>
                          <Show when={c === "refuerzo"}>
                            <span class="type-caption font-semibold">
                              {k.comprobaciones} comprobaciones
                            </span>
                          </Show>
                          <Show when={c === "versiones"}>
                            <span class="type-caption">
                              {JUICIOS[juzgarPoda(k)]}
                            </span>
                          </Show>
                        </>
                      )}
                    </Show>
                  </BotonOpcion>
                );
              }}
            </For>
          </div>
        )}
      </Show>

      <CampoDatos
        etiqueta="Números positivos, dos puntos y el objetivo"
        inicial={aTextoSuma(INICIAL[c])}
        accion="Explorar"
        error={error}
        alEnviar={enviar}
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
      </Lateral>
    </div>
  );
}
