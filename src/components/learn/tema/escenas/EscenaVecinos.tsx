/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { cifra } from "@lib/study/escenas/costo-total";
import { dec } from "@lib/study/escenas/streaming";
import {
  POR_LINEA,
  PRECIO_FALLO,
  huecosDeNodos,
  pasosRecorrido,
  pasosTecho,
  type ModoCache,
  type PasoCurva,
} from "@lib/study/escenas/restricciones-reales";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Curva } from "./restricciones-partes";

export type Capitulo = "recorrido" | "medida";

const CODIGO = [
  "función leer(cosa):",
  "    línea ← donde vive cosa",
  "    si línea no está en la caché:",
  "        traerla  # cuesta mucho",
  "    comparar cosa con la clave",
];

const N = 20;
const CLAVE = 14;
const ALTO_LINEA = 32;
const ALTO_NODO = 38;
const ROTULO = 22;

function Recorrido() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => pasosRecorrido(CLAVE, PRECIO_FALLO, N),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const celda = () => lienzo() / POR_LINEA;
  const lineasArray = Math.ceil(N / POR_LINEA);
  const altoArray = ROTULO + lineasArray * (ALTO_LINEA + 6);
  const columnas = () => (lienzo() < 460 ? 5 : 10);
  const filas = () => Math.ceil(N / columnas());
  const caja = () => lienzo() / columnas();
  const alto = () => altoArray + ROTULO + 10 + filas() * (ALTO_NODO + 6);

  const hueco = huecosDeNodos(N);
  const claveEn = Array.from({ length: N }, (_, h) => {
    for (let k = 1; k <= N; k += 1) if (hueco(k) === h) return k;
    return 0;
  });
  const centro = (clave: number) => {
    const h = hueco(clave);
    const col = h % columnas();
    const fila = Math.floor(h / columnas());
    return {
      x: (col + 0.5) * caja(),
      y: altoArray + 10 + ROTULO + fila * (ALTO_NODO + 6) + ALTO_NODO / 2,
    };
  };
  const leidasArray = () => new Set(paso().array.map((v) => v.clave));
  const lineasCargadas = () => new Set(paso().array.map((v) => v.linea));
  const leidosArbol = () => new Set(paso().arbol.map((v) => v.clave));
  const ultimoArray = () => paso().array.at(-1)?.clave;
  const ultimoArbol = () => paso().arbol.at(-1)?.clave;
  const camino = () =>
    paso()
      .arbol.map((v) => {
        const c = centro(v.clave);
        return `${c.x},${c.y}`;
      })
      .join(" ");

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 1, max: N, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(pasosRecorrido(l.valores[0]!, PRECIO_FALLO, N));
  };
  const lineas = () =>
    CODIGO.map((texto, k) => ({
      texto,
      activa:
        !r.espera() &&
        paso().fase === "busca" &&
        (k === 4 ||
          (k >= 2 &&
            k <= 3 &&
            Boolean(paso().array.at(-1)?.fallo || paso().arbol.at(-1)?.fallo))),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Comparaciones, array y árbol"
          valor={`${paso().comparacionesArray} y ${paso().comparacionesArbol}`}
        />
        <Dato
          nombre="Líneas traídas, array y árbol"
          valor={`${paso().fallosArray} y ${paso().fallosArbol}`}
          activa={paso().fase === "busca"}
        />
        <Dato
          nombre="Costo, array y árbol"
          valor={`${cifra(paso().costoArray)} y ${cifra(paso().costoArbol)}`}
          activa={paso().fase === "fin"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Memoria del array y del árbol. El array leyó ${paso().comparacionesArray} claves en ${paso().fallosArray} líneas. El árbol leyó ${paso().comparacionesArbol} nodos en ${paso().fallosArbol} líneas.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <text x={2} y={14} class="fill-foreground text-[13px] font-semibold">
          Array: 3 líneas seguidas
        </text>
        <For each={Array.from({ length: lineasArray }, (_, l) => l)}>
          {(l) => (
            <rect
              x={1}
              y={ROTULO + l * (ALTO_LINEA + 6)}
              width={Math.max(0, lienzo() - 2)}
              height={ALTO_LINEA}
              rx="8"
              stroke-width="1.5"
              data-foco={lineasCargadas().has(l) ? "" : undefined}
              class="escena-cubeta transition-colors duration-200"
            />
          )}
        </For>
        <For each={Array.from({ length: N }, (_, k) => k + 1)}>
          {(c) => {
            const fila = Math.floor((c - 1) / POR_LINEA);
            const col = (c - 1) % POR_LINEA;
            return (
              <text
                x={(col + 0.5) * celda()}
                y={ROTULO + fila * (ALTO_LINEA + 6) + ALTO_LINEA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "font-mono text-[14px]",
                  c === ultimoArray()
                    ? "fill-foreground font-bold underline"
                    : leidasArray().has(c)
                      ? "fill-foreground font-semibold"
                      : "fill-muted-foreground",
                ]}
              >
                {c}
              </text>
            );
          }}
        </For>

        <text
          x={2}
          y={altoArray + 10 + 14}
          class="fill-foreground text-[13px] font-semibold"
        >
          Árbol: 20 líneas sueltas
        </text>
        <For each={claveEn} keyed={false}>
          {(c, h) => {
            const col = () => h % columnas();
            const fila = () => Math.floor(h / columnas());
            return (
              <rect
                x={col() * caja() + 2}
                y={altoArray + 10 + ROTULO + fila() * (ALTO_NODO + 6)}
                width={Math.max(0, caja() - 4)}
                height={ALTO_NODO}
                rx="8"
                stroke-width="1.5"
                data-foco={leidosArbol().has(c()) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
            );
          }}
        </For>
        <polyline
          points={camino()}
          fill="none"
          stroke-width="2"
          class="stroke-gold"
        />
        <For each={claveEn} keyed={false}>
          {(c, h) => {
            const col = () => h % columnas();
            const fila = () => Math.floor(h / columnas());
            return (
              <text
                x={(col() + 0.5) * caja()}
                y={
                  altoArray +
                  10 +
                  ROTULO +
                  fila() * (ALTO_NODO + 6) +
                  ALTO_NODO / 2
                }
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "font-mono text-[14px]",
                  c() === ultimoArbol()
                    ? "fill-foreground font-bold underline"
                    : leidosArbol().has(c())
                      ? "fill-foreground font-semibold"
                      : "fill-muted-foreground",
                ]}
              >
                {c()}
              </text>
            );
          }}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Una línea iluminada ya está en la caché. Traerla cuesta lo que{" "}
        {PRECIO_FALLO} comparaciones: un supuesto de este ejemplo, del orden de
        lo que tarda la memoria principal.
      </p>

      <CampoDatos
        etiqueta="La clave que buscas, de 1 a 20"
        inicial={String(CLAVE)}
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "La primera", texto: "1" },
          { nombre: "La del medio", texto: "10" },
          { nombre: "La última", texto: "20" },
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

const MODOS: { id: ModoCache; nombre: string }[] = [
  { id: "fria", nombre: "Caché fría" },
  { id: "tibia", nombre: "Caché tibia" },
];

function Medida() {
  let raiz: HTMLDivElement | undefined;
  const [modo, setModo] = createSignal<ModoCache>("fria");
  const [precio, setPrecio] = createSignal(PRECIO_FALLO);
  const [error, setError] = createSignal("");
  const medir = () => pasosTecho(precio(), modo());
  const r = usarPasos<PasoCurva>(() => raiz, medir);
  const paso = r.paso;
  const oculta = () => Boolean(r.espera());
  const k = () => paso().hasta - 1;
  const leida = (s: number) => {
    const v = paso().series[s]!.valores[k()];
    return oculta() || v == null ? "?" : dec(v);
  };
  const elegir = (id: ModoCache) => {
    setModo(id);
    r.cargar(medir());
  };
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 0,
      max: 500,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setPrecio(l.valores[0]!);
    r.cargar(medir());
  };
  const lineas = () =>
    [
      "para cada n:",
      modo() === "fria"
        ? "    vaciar la caché antes de cada búsqueda"
        : "    dejar la caché como quedó, con 64 líneas",
      "    contar comparaciones y líneas traídas",
      "    costo ← comparaciones + precio × líneas",
    ].map((texto, i) => ({ texto, activa: !r.espera() && i === 3 }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Estado de la caché"
        class="flex flex-wrap gap-2"
      >
        <For each={MODOS}>
          {(o) => (
            <button
              type="button"
              aria-pressed={modo() === o.id ? "true" : "false"}
              class={modo() === o.id ? PRINCIPAL : BOTON}
              onClick={() => elegir(o.id)}
            >
              {o.nombre}
            </button>
          )}
        </For>
      </div>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={String(paso().marcas[k()])} activa />
        <Dato nombre="Array" valor={leida(0)} />
        <Dato nombre="Árbol" valor={leida(1)} />
      </div>

      <Curva
        paso={paso}
        oculta={oculta}
        clave={() => `${modo()}:${precio()}`}
        etiqueta={
          oculta()
            ? "Gráfica medida, con la última marca oculta."
            : paso().texto
        }
      />

      <Show when={modo() === "tibia"}>
        <p class="m-0 type-caption text-muted-foreground">
          Tibia: las búsquedas se siguen unas a otras y la caché guarda 64
          líneas, así que lo pequeño ya está dentro.
        </p>
      </Show>

      <CampoDatos
        etiqueta="Lo que cuesta traer una línea, en comparaciones"
        inicial={String(PRECIO_FALLO)}
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Gratis, como en la notación", texto: "0" },
          { nombre: "10", texto: "10" },
          { nombre: "300", texto: "300" },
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

export default function EscenaVecinos(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "medida"} fallback={<Recorrido />}>
      <Medida />
    </Show>
  );
}
