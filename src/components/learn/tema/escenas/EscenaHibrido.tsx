/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { cifra } from "@lib/study/escenas/costo-total";
import {
  pasosCorte,
  pasosPista,
  pasosTamano,
  type Carril,
  type PasoCurva,
} from "@lib/study/escenas/restricciones-reales";
import { BOTON, Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Curva } from "./restricciones-partes";

export type Capitulo = "carrera" | "tamano" | "corte";

const CODIGO = [
  "función ordenar(a, ini, fin, corte):",
  "    si fin − ini ≤ corte:",
  "        inserción(a, ini, fin)",
  "        devolver",
  "    mitad ← ⌊(ini + fin) / 2⌋",
  "    ordenar(a, ini, mitad, corte)",
  "    ordenar(a, mitad, fin, corte)",
  "    mezclar(a, ini, mitad, fin)",
];

const INICIAL = "5, 2, 8, 1, 9, 3, 7, 4";
const CELDA_MAX = 56;
const ALTO_CELDA = 40;
const PISTA = 86;
const ALTO = PISTA * 2;

function Carrera() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => pasosPista([5, 2, 8, 1, 9, 3, 7, 4]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const celda = createMemo(() =>
    Math.min(CELDA_MAX, lienzo() / paso().a.length),
  );
  const x0 = () => (lienzo() - celda() * paso().a.length) / 2;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { largoMin: 2, largoMax: 12 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(pasosPista(l.valores));
  };
  const estado = (c: Carril) => (c.termino ? cifra(c.total) : "sigue");
  const lineas = () =>
    CODIGO.map((texto, k) => ({
      texto,
      activa:
        !r.espera() &&
        ((k === 2 && paso().corriendo && !paso().insercion.termino) ||
          (k === 7 && paso().corriendo && !paso().mezcla.termino)),
    }));

  const Pista = (p: { nombre: string; y: number; c: () => Carril }) => (
    <g>
      <text
        x={x0() + 2}
        y={p.y + 12}
        class="fill-foreground text-[13px] font-semibold"
      >
        {p.nombre}
      </text>
      <Show when={p.c().termino}>
        <text
          x={lienzo() - x0() - 2}
          y={p.y + 12}
          text-anchor="end"
          class="fill-foreground text-[13px]"
        >
          acabó en {cifra(p.c().total)}
        </text>
      </Show>
      <g data-cinta>
        <For each={paso().a} keyed={false}>
          {(v, id) => (
            <Vuelo
              x={() => x0() + p.c().orden.indexOf(id) * celda()}
              y={() => p.y + 18}
            >
              <rect
                x={1.5}
                y={0}
                width={Math.max(0, celda() - 3)}
                height={ALTO_CELDA}
                rx="8"
                stroke-width="1.5"
                class="escena-cubeta"
              />
              <text
                x={celda() / 2}
                y={ALTO_CELDA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[15px] font-semibold"
              >
                {v()}
              </text>
            </Vuelo>
          )}
        </For>
      </g>
      <For each={p.c().tramos} keyed={false}>
        {(t) => (
          <rect
            x={x0() + t()[0] * celda() + 1.5}
            y={p.y + 18 + ALTO_CELDA + 4}
            width={Math.max(0, (t()[1] - t()[0]) * celda() - 3)}
            height={6}
            rx="3"
            class="fill-gold"
          />
        )}
      </For>
    </g>
  );

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Gastadas por cada uno"
          valor={cifra(paso().gasto)}
          activa
        />
        <Dato nombre="Inserción" valor={estado(paso().insercion)} />
        <Dato nombre="Merge sort" valor={estado(paso().mezcla)} />
      </div>

      <svg
        role="img"
        aria-label={`Dos carriles con ${paso().a.length} valores. ${cifra(paso().gasto)} operaciones gastadas. Inserción ${paso().insercion.termino ? "ha terminado" : "sigue"}; merge sort ${paso().mezcla.termino ? "ha terminado" : "sigue"}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <Pista nombre="Inserción" y={0} c={() => paso().insercion} />
        <Pista nombre="Merge sort" y={PISTA} c={() => paso().mezcla} />
      </svg>

      <CampoDatos
        etiqueta="Tu array, hasta 12 valores"
        inicial={INICIAL}
        accion="Correr"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Casi ordenado", texto: "1, 2, 3, 5, 4, 6, 7, 8" },
          {
            nombre: "Doce al revés",
            texto: "12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1",
          },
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

function Medicion(props: { capitulo: "tamano" | "corte" }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [semilla, setSemilla] = createSignal(1);
  const [n, setN] = createSignal(1000);
  const [error, setError] = createSignal("");
  const medir = () =>
    c === "tamano" ? pasosTamano(semilla()) : pasosCorte(n(), semilla());
  const r = usarPasos<PasoCurva>(() => raiz, medir);
  const paso = r.paso;
  const oculta = () => Boolean(r.espera());
  const k = () => paso().hasta - 1;
  const leida = (s: number) =>
    oculta() ? "?" : cifra(paso().series[s]!.valores[k()] ?? 0);
  const otra = () => {
    setSemilla(semilla() + 1);
    flush();
    r.cargar(medir());
  };
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 100,
      max: 2000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    flush();
    r.cargar(medir());
  };
  const lineas = () =>
    CODIGO.map((texto, i) => ({
      texto,
      activa: !r.espera() && (c === "corte" ? i === 1 : i === 2 || i === 7),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre={c === "tamano" ? "n" : "corte"}
          valor={String(paso().marcas[k()])}
          activa
        />
        <Dato
          nombre={c === "tamano" ? "Inserción" : "Operaciones"}
          valor={leida(0)}
        />
        <Show when={c === "tamano"}>
          <Dato nombre="Merge sort" valor={leida(1)} />
        </Show>
      </div>

      <Curva
        paso={paso}
        oculta={oculta}
        clave={() => `${semilla()}:${n()}`}
        etiqueta={
          oculta()
            ? "Gráfica medida, con la última marca oculta."
            : paso().texto
        }
      />

      <div class="flex flex-wrap gap-2">
        <button type="button" class={BOTON} onClick={otra}>
          Otros arrays
        </button>
      </div>

      <Show when={c === "corte"}>
        <CampoDatos
          etiqueta="Tamaño del array, de 100 a 2000"
          inicial="1000"
          accion="Medir"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "200", texto: "200" },
            { nombre: "2000", texto: "2000" },
          ]}
        />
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

export default function EscenaHibrido(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo !== "carrera"} fallback={<Carrera />}>
      <Medicion capitulo={props.capitulo as "tamano" | "corte"} />
    </Show>
  );
}
