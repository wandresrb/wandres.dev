/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  ALQUILAR,
  COMPRAR,
  PRECIO,
  temporadas,
  trazarMismos,
  trazarPeor,
  trazarRegla,
  trazarTemporadas,
  type Decision,
  type FaseEsqui,
  type PasoEsqui,
} from "@lib/study/escenas/en-linea";
import { LienzoMedida } from "./costo-comun";
import { TablaCorridas } from "./en-linea-partes";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import type { Medida } from "./alg-grafica";

export type Capitulo = "jugar" | "regla" | "peor" | "mismos";

type Linea = { texto: string; fases?: readonly FaseEsqui[] };

const CODIGO: Record<Capitulo, Linea[]> = {
  jugar: [
    { texto: "para cada día que vuelves:", fases: ["decide"] },
    { texto: "    decidir sin ver mañana", fases: ["decide"] },
    { texto: "    si alquilas: pagado ← pagado + 1", fases: ["decide"] },
    { texto: "    si compras: pagado ← pagado + B", fases: ["decide"] },
    { texto: "# al acabar se conoce d:" },
    { texto: "opt ← min(d, B)", fases: ["revela", "fin"] },
    { texto: "veces ← pagado / opt", fases: ["revela", "fin"] },
  ],
  regla: [
    { texto: "función regla(d, t, B):" },
    { texto: "    si d < t:", fases: ["alquila"] },
    { texto: "        devolver d  # solo alquilaste", fases: ["alquila"] },
    { texto: "    devolver (t − 1) + B  # compraste", fases: ["compra"] },
    { texto: "opt ← min(d, B)", fases: ["alquila", "compra"] },
  ],
  peor: [
    { texto: "función adversario(t, B):" },
    { texto: "    d ← t  # paras el día que compras", fases: ["mide"] },
    { texto: "    pagas ← (t − 1) + B", fases: ["mide"] },
    { texto: "    devolver pagas / min(t, B)", fases: ["mide"] },
    { texto: "para cada t:", fases: ["todas"] },
    { texto: "    medir adversario(t, B)", fases: ["todas"] },
  ],
  mismos: [
    { texto: "función esperar_o_cambiar(B):" },
    { texto: "    esperar B − 1 pagando 1 cada vez", fases: ["compra"] },
    { texto: "    si sigue igual: cambiar, B", fases: ["compra"] },
  ],
};

const INICIAL: Record<Capitulo, string> = {
  jugar: "7",
  regla: "14",
  peor: "7, 10",
  mismos: "10",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  jugar: [
    { nombre: "Semilla 11", texto: "11" },
    { nombre: "Semilla 42", texto: "42" },
  ],
  regla: [
    { nombre: "d = 1", texto: "1" },
    { nombre: "d = 25", texto: "25" },
  ],
  peor: [
    { nombre: "Comprar el día 3", texto: "3, 10" },
    { nombre: "Precio 20", texto: "15, 20" },
  ],
  mismos: [
    { nombre: "B = 3", texto: "3" },
    { nombre: "B = 20", texto: "20" },
  ],
};

const ETIQUETA: Record<Capitulo, { campo: string; accion: string }> = {
  jugar: { campo: "Otras temporadas, semilla", accion: "Jugar de nuevo" },
  regla: { campo: "Tu d, de 1 a 30", accion: "Probar" },
  peor: { campo: "Tu día t, precio B", accion: "Enfrentar" },
  mismos: { campo: "Costo del cambio, B", accion: "Cambiar" },
};

const NOMBRE_TUYA: Record<Capitulo, string> = {
  jugar: "Tú",
  regla: "La regla",
  peor: "La regla",
  mismos: "La regla",
};

const SEMILLA = 7;
const ALTO = 220;
const IZQ = 30;
const DER = 10;
const ARRIBA = 30;
const ABAJO = 24;

const camino = (
  v: readonly number[],
  x: (d: number) => number,
  y: (c: number) => number,
) => {
  let d = `M${x(0)} ${y(v[0] ?? 0)}`;
  for (let i = 1; i < v.length; i += 1) d += ` V${y(v[i]!)} H${x(i)}`;
  return d;
};

export default function EscenaEsquis(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [dias, setDias] = createSignal(temporadas(SEMILLA));
  const [decisiones, setDecisiones] = createSignal<readonly Decision[]>([]);
  const [clave, setClave] = createSignal("10");

  const primeros = (): PasoEsqui[] => {
    if (c === "jugar") return trazarTemporadas(dias(), []);
    if (c === "regla") return trazarRegla();
    if (c === "peor") return trazarPeor();
    return trazarMismos();
  };
  const r = usarPasos(() => raiz, primeros);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const techo = createMemo(
    () => Math.max(2 * paso().B, ...paso().tuya, ...(paso().opt ?? [])) + 1,
  );
  const X = (d: number) => IZQ + (d * (W() - IZQ - DER)) / paso().dias;
  const Y = (v: number) =>
    ALTO - ABAJO - (v * (ALTO - ABAJO - ARRIBA)) / techo();
  const pagado = () =>
    paso().tuya[Math.min(paso().hoy, paso().tuya.length - 1)]!;

  const marcasY = () =>
    [1, 2, 3].map((n) => n * paso().B).filter((v) => v < techo());
  const marcasX = () => {
    const salto =
      paso().dias <= 15 || (paso().dias <= 30 && W() >= 420) ? 5 : 10;
    return Array.from(
      { length: Math.floor(paso().dias / salto) },
      (_, i) => (i + 1) * salto,
    );
  };

  const decidir = (d: Decision) => {
    const i = r.i();
    const nuevas = [...decisiones(), d];
    setDecisiones(nuevas);
    r.cargar(trazarTemporadas(dias(), nuevas));
    r.irA(i + 1);
  };

  const enviar = (texto: string) => {
    const l = leerNumeros(
      texto,
      c === "peor"
        ? { min: 1, max: 45, largoMin: 2, largoMax: 2 }
        : c === "jugar"
          ? { min: 0, max: 9999, largoMin: 1, largoMax: 1 }
          : c === "regla"
            ? { min: 1, max: 30, largoMin: 1, largoMax: 1 }
            : { min: 2, max: 20, largoMin: 1, largoMax: 1 },
    );
    if (!l.ok) return setError(l.error);
    const [a, b] = l.valores as [number, number];
    if (c === "peor" && (b < 2 || b > 20))
      return setError("El precio B debe estar entre 2 y 20.");
    if (c === "peor" && a > 2 * b + 5)
      return setError(`Con B = ${b}, elige t de 1 a ${2 * b + 5}.`);
    setError("");
    if (c === "jugar") {
      const nuevas = temporadas(a);
      setDias(nuevas);
      setDecisiones([]);
      return r.cargar(trazarTemporadas(nuevas, []));
    }
    if (c === "regla") {
      const pasos = trazarRegla(a);
      r.cargar(pasos);
      return r.irA(pasos.findIndex((p) => p.hoy === a));
    }
    if (c === "peor") {
      const pasos = trazarPeor(b, a);
      setClave(String(b));
      r.cargar(pasos);
      return r.irA(
        pasos.findIndex(
          (p) => p.filas[p.actual ?? -1]?.etiqueta === `t = ${a}`,
        ),
      );
    }
    r.cargar(trazarMismos(a));
  };

  const medida = createMemo<Medida>(() => ({
    forma: "barras",
    marcas: Array.from({ length: paso().dias }, (_, i) => i + 1),
    ejeX: "Día de compra t",
    ejeY: "Razón en el peor caso",
    series: [
      { nombre: "Razón medida", valores: paso().vistos ?? [], tono: "heroe" },
    ],
  }));

  const lineas = () =>
    CODIGO[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const descripcion = () => {
    const p = paso();
    return `Escalera de lo pagado: ${pagado()} al final del día ${p.hoy}.${p.opt ? ` Quien conoce el futuro pagó ${p.opt.at(-1)}.` : " El resto de los días está oculto."}`;
  };
  const eje = () => paso().vestido?.ejeX ?? "días";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${W()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={14} class="fill-muted-foreground text-[12px]">
          Pagado
        </text>
        <For each={marcasY()}>
          {(v) => (
            <g>
              <line
                x1={IZQ}
                x2={W() - DER}
                y1={Y(v)}
                y2={Y(v)}
                stroke-dasharray="2 5"
                class="stroke-border"
              />
              <text
                x={IZQ - 6}
                y={Y(v) + 4}
                text-anchor="end"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {v}
              </text>
            </g>
          )}
        </For>
        <line
          x1={IZQ}
          x2={W() - DER}
          y1={Y(0)}
          y2={Y(0)}
          class="stroke-muted-foreground"
        />
        <For each={marcasX()}>
          {(d) => (
            <text
              x={X(d)}
              y={ALTO - 6}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {d}
            </text>
          )}
        </For>

        <Show when={paso().niebla}>
          <rect
            x={X(paso().hoy)}
            y={ARRIBA - 8}
            width={Math.max(0, X(paso().dias) - X(paso().hoy))}
            height={Y(0) - ARRIBA + 8}
            rx="6"
            class="fill-foreground/10 transition-all duration-300"
          />
          <text
            x={(X(paso().hoy) + X(paso().dias)) / 2}
            y={(ARRIBA + Y(0)) / 2}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[28px] font-semibold"
          >
            ?
          </text>
        </Show>

        <Show when={paso().ultimo !== undefined}>
          <line
            x1={X(paso().ultimo!)}
            x2={X(paso().ultimo!)}
            y1={ARRIBA - 8}
            y2={Y(0)}
            stroke-dasharray="3 4"
            class="stroke-muted-foreground"
          />
          <text
            x={
              X(paso().ultimo!) > W() / 2
                ? X(paso().ultimo!) - 4
                : Math.max(52, X(paso().ultimo!) + 4)
            }
            y={14}
            text-anchor={X(paso().ultimo!) > W() / 2 ? "end" : "start"}
            class="fill-foreground text-[12px]"
          >
            Último: {paso().ultimo}
          </text>
        </Show>

        <path
          d={camino(paso().tuya, X, Y)}
          fill="none"
          stroke-width="2.5"
          class="stroke-current"
        />
        <Show when={paso().opt}>
          <path
            d={camino(paso().opt!, X, Y)}
            fill="none"
            stroke-width="2.5"
            stroke-dasharray="6 4"
            class="stroke-gold"
          />
        </Show>
        <Show when={paso().compra !== undefined}>
          <circle
            cx={X(paso().compra! - 1)}
            cy={Y(paso().tuya[paso().compra!] ?? 0)}
            r="5"
            stroke-width="2"
            class="fill-background stroke-current"
          />
        </Show>
        <Vuelo x={() => X(paso().hoy)} y={() => Y(pagado())}>
          <circle r="6" class="fill-gold" />
        </Vuelo>
      </svg>

      <p class="m-0 flex flex-wrap gap-x-4 gap-y-1 type-caption text-muted-foreground">
        <span>
          Línea continua: {NOMBRE_TUYA[c].toLowerCase()}. Línea de rayas: quien
          conoce el futuro.
        </span>
        <span>A lo ancho, {eje().toLowerCase()}. El aro marca la compra.</span>
      </p>

      <Show when={c === "jugar" && r.espera()}>
        <div
          role="group"
          aria-label="Tu decisión de hoy"
          class="flex flex-wrap gap-2"
        >
          <button type="button" class={BOTON} onClick={() => decidir("a")}>
            {ALQUILAR}, 1
          </button>
          <button type="button" class={PRINCIPAL} onClick={() => decidir("c")}>
            {COMPRAR}, {PRECIO}
          </button>
        </div>
      </Show>

      <Show when={paso().filas.length}>
        <TablaCorridas
          cabecera={
            c === "jugar" ? "Temporada" : c === "peor" ? "Compras" : "Días"
          }
          tuya={c === "jugar" ? "Pagaste" : "Pagas"}
          filas={() => paso().filas}
          actual={() => paso().actual}
        />
      </Show>

      <Show when={c === "peor"}>
        <LienzoMedida
          medida={medida}
          clave={clave}
          etiqueta={() =>
            `Razón en el peor caso según el día de compra. Probados ${paso().vistos?.filter((v) => v !== null).length ?? 0} días.`
          }
        />
      </Show>

      <CampoDatos
        etiqueta={ETIQUETA[c].campo}
        inicial={INICIAL[c]}
        accion={ETIQUETA[c].accion}
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={c === "jugar" ? () => undefined : r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}
