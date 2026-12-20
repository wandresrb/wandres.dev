/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, createUniqueId } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  EJEMPLO,
  dec,
  leerRondas,
  nombre,
  trazarCota,
  trazarCuna,
  trazarSuave,
  trazarTecho,
  type FaseCuna,
  type FaseTecho,
  type PasoCuna,
  type Ronda,
} from "@lib/study/escenas/pesos-multiplicativos";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Rayado } from "./pesos-partes";

export type Capitulo = "techo" | "suelo" | "cuna" | "cota" | "suave";

const TEXTO_EJEMPLO = "1101 1010 0111 1101 0011 1100";
const RONDAS_EJEMPLOS = [
  { nombre: "El ejemplo", texto: TEXTO_EJEMPLO },
  { nombre: "Dos expertos", texto: "101 100 010 011 101 100" },
  { nombre: "Fallos seguidos", texto: "1100 0011 1100 0011 1100 0011" },
];
const CAMPO_RONDAS =
  "Tus rondas: un dígito por experto y al final la respuesta real";

const CODIGO_TECHO: { texto: string; fases?: readonly FaseTecho[] }[] = [
  { texto: "W ← n", fases: ["inicio"] },
  { texto: "en cada ronda:" },
  { texto: "    F ← peso de los que fallaron", fases: ["vota"] },
  { texto: "    si el algoritmo falló:", fases: ["vota"] },
  { texto: "        F ≥ W / 2  # ese lado ganó", fases: ["vota"] },
  { texto: "    W ← W − F / 2", fases: ["corta"] },
  { texto: "# tras m errores: W ≤ n × (3/4)^m", fases: ["fin"] },
];

const CODIGO_SUELO: typeof CODIGO_TECHO = [
  { texto: "w[mejor] ← 1", fases: ["inicio"] },
  { texto: "en cada ronda:" },
  { texto: "    si el mejor falló:", fases: ["vota"] },
  { texto: "        w[mejor] ← w[mejor] / 2", fases: ["corta"] },
  { texto: "# al final: w[mejor] = (1/2)^k", fases: ["fin"] },
  { texto: "# W suma todos: W ≥ (1/2)^k", fases: ["fin"] },
];

const CODIGO_CUNA: Record<
  "cuna" | "cota" | "suave",
  { texto: string; fases?: readonly FaseCuna[] }[]
> = {
  cuna: [
    { texto: "# techo", fases: ["techo", "corre"] },
    { texto: "W ≤ n × (3/4)^m", fases: ["techo", "corre"] },
    { texto: "# suelo", fases: ["suelo", "corre"] },
    { texto: "(1/2)^k ≤ W", fases: ["suelo", "corre"] },
    { texto: "# juntos, con logaritmos base 2", fases: ["cruce", "fin"] },
    { texto: "−k ≤ log₂ n − m × log₂(4/3)", fases: ["cruce", "fin"] },
    { texto: "m ≤ (k + log₂ n) / log₂(4/3)", fases: ["fin"] },
  ],
  cota: [
    { texto: "m ≤ (k + log₂ n) / log₂(4/3)", fases: ["fin"] },
    { texto: "  ≈ 2,41 × k  # lo del mejor", fases: ["suelo", "fin"] },
    { texto: "  + 2,41 × log₂ n  # no saber", fases: ["techo", "fin"] },
  ],
  suave: [
    { texto: "para cada i con p[i] ≠ y:" },
    { texto: "    w[i] ← w[i] × (1 − ε)", fases: ["fin"] },
    { texto: "# el techo baja menos: (1 − ε/2)^m" },
    { texto: "# el suelo baja menos: (1 − ε)^k" },
  ],
};

const ANCHO_BARRA = 52;
const Y_BARRA = 66;
const ALTO_BARRAS = 164;

function Barras(props: { capitulo: "techo" | "suelo" }) {
  const c = props.capitulo;
  const hueco = `rayas-${createUniqueId()}`;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarTecho(EJEMPLO, c === "techo"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const px = () => W() / paso().n;

  const trozos = createMemo(() => {
    const p = paso();
    const orden = p.w.map((_, e) => e);
    if (c === "suelo")
      orden.sort((a, b) => Number(b === p.mejor) - Number(a === p.mejor));
    else if (p.fallan)
      orden.sort((a, b) => Number(p.fallan![b]) - Number(p.fallan![a]));
    const pos = new Map<number, number>();
    let x = 0;
    for (const e of orden) {
      pos.set(e, x);
      x += p.w[e]! * px();
    }
    return p.w.map((w, e) => ({ e, x: pos.get(e)!, ancho: w * px() }));
  });
  const peso = () => {
    const p = paso();
    return p.fase === "vota"
      ? p.w.reduce((a, w, e) => a + (p.fallan?.[e] ? w : 0), 0)
      : 0;
  };
  const xTecho = () => Math.min(W(), paso().techo * px());
  const xSuelo = () => 0.5 ** paso().kMejor * px();
  const anclaDe = (x: number) => (x > W() * 0.6 ? "end" : "start");

  const enviar = (texto: string) => {
    const l = leerRondas(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarTecho(l.rondas, c === "techo"));
  };
  const lineas = () =>
    (c === "techo" ? CODIGO_TECHO : CODIGO_SUELO).map((l) => ({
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
        <Dato
          nombre="W, la suma de los pesos"
          valor={dec(paso().W, 4)}
          activa={paso().fase === "corta"}
        />
        <Dato nombre="Errores del algoritmo, m" valor={String(paso().m)} />
        <Show
          when={c === "techo"}
          fallback={
            <Dato
              nombre={`Peso de ${nombre(paso().mejor)}, el mejor`}
              valor={dec(0.5 ** paso().kMejor, 4)}
            />
          }
        >
          <Dato nombre="n × (¾)^m" valor={dec(paso().techo, 4)} />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`W vale ${dec(paso().W, 4)}. Techo ${dec(paso().techo, 4)}. Peso del mejor experto ${dec(0.5 ** paso().kMejor, 4)}.`}
        viewBox={`0 0 ${W()} ${ALTO_BARRAS}`}
        class="h-auto w-full text-foreground"
      >
        <Rayado id={hueco} />
        <rect
          x={0}
          y={Y_BARRA}
          width={W()}
          height={ANCHO_BARRA}
          rx="6"
          stroke-width="1.5"
          stroke-dasharray="4 4"
          fill="none"
          class="stroke-border"
        />
        <For keyed={false} each={trozos()}>
          {(t) => {
            const falla = () => paso().fallan?.[t().e] ?? false;
            const mejor = () => c === "suelo" && t().e === paso().mejor;
            return (
              <g>
                <rect
                  x={t().x}
                  y={Y_BARRA}
                  width={t().ancho}
                  height={ANCHO_BARRA}
                  stroke-width="1.5"
                  fill={falla() && !mejor() ? `url(#${hueco})` : undefined}
                  class={[
                    "transition-all duration-500",
                    falla() ? "stroke-destructive" : "stroke-gold",
                    falla() && !mejor()
                      ? ""
                      : mejor()
                        ? "fill-gold"
                        : "fill-gold/25",
                  ]}
                />
                <Show when={t().ancho >= 26}>
                  <text
                    x={t().x + t().ancho / 2}
                    y={Y_BARRA + ANCHO_BARRA / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class={[
                      "font-mono text-[13px] font-semibold",
                      mejor() ? "fill-background" : "fill-current",
                    ]}
                  >
                    {nombre(t().e)}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>

        <line
          x1={xTecho()}
          x2={xTecho()}
          y1={22}
          y2={Y_BARRA + ANCHO_BARRA + 8}
          stroke-width="2"
          class="stroke-foreground"
        />
        <text
          x={xTecho() + (anclaDe(xTecho()) === "end" ? -6 : 6)}
          y={18}
          text-anchor={anclaDe(xTecho())}
          class="fill-foreground text-[13px]"
        >
          techo, n × (¾)^m
        </text>

        <Show when={c === "techo" && paso().fase === "vota"}>
          <line
            x1={(paso().W * px()) / 2}
            x2={(paso().W * px()) / 2}
            y1={Y_BARRA - 6}
            y2={Y_BARRA + ANCHO_BARRA + 14}
            stroke-dasharray="3 3"
            stroke-width="1.5"
            class="stroke-muted-foreground"
          />
          <text
            x={Math.max(38, (paso().W * px()) / 2)}
            y={Y_BARRA + ANCHO_BARRA + 30}
            text-anchor="middle"
            class="fill-muted-foreground text-[13px]"
          >
            mitad de W
          </text>
        </Show>
        <Show when={c === "techo" && !r.espera() && peso() > 0}>
          <text x={0} y={Y_BARRA - 12} class="fill-destructive text-[13px]">
            fallaron: {dec(peso(), 4)}
          </text>
        </Show>

        <Show when={c === "suelo"}>
          <line
            x1={xSuelo()}
            x2={xSuelo()}
            y1={Y_BARRA - 8}
            y2={Y_BARRA + ANCHO_BARRA + 14}
            stroke-width="2"
            class="stroke-gold transition-all duration-500"
          />
          <text
            x={xSuelo() + (anclaDe(xSuelo()) === "end" ? -6 : 6)}
            y={Y_BARRA + ANCHO_BARRA + 30}
            text-anchor={anclaDe(xSuelo())}
            class="fill-foreground text-[13px]"
          >
            suelo, (½)^{paso().kMejor}
          </text>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Lo punteado es el W inicial. Lo rayado es el peso de quienes fallaron
        esta ronda.
      </p>

      <CampoDatos
        etiqueta={CAMPO_RONDAS}
        inicial={TEXTO_EJEMPLO}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={RONDAS_EJEMPLOS}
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

const ALTO = 280;
const IZQ = 30;
const DER = 8;
const ARRIBA = 24;
const ABAJO = 24;
const BAJO_SUELO = 30;

const log2 = Math.log2;

function Cuna(props: { capitulo: "cuna" | "cota" | "suave" }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [rondas, setRondas] = createSignal<readonly Ronda[]>(EJEMPLO);
  const primeros = (): PasoCuna[] => {
    if (c === "cuna") return trazarCuna(EJEMPLO);
    if (c === "cota") return trazarCota(1000, 10);
    return trazarSuave(EJEMPLO);
  };
  const r = usarPasos(() => raiz, primeros);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;

  const xMax = createMemo(() => Math.max(4, Math.ceil(paso().cota) + 1));
  const arriba = () => log2(paso().n);
  const piso = () => paso().k * log2(1 - paso().eps);
  const baja = () => log2(2 / (2 - paso().eps));
  const X = (m: number) => IZQ + (m * (W() - IZQ - DER)) / xMax();
  const Y = (l: number) => {
    const alto = ALTO - ARRIBA - ABAJO - BAJO_SUELO;
    return ARRIBA + ((arriba() - l) * alto) / Math.max(1e-9, arriba() - piso());
  };
  const finTecho = () => {
    const m = Math.min(xMax(), (arriba() - piso()) / baja());
    return { x: X(m), y: Y(arriba() - m * baja()) };
  };
  const marcasX = createMemo(() => {
    const salto = Math.max(1, Math.ceil(xMax() / 6));
    return Array.from(
      { length: Math.floor(xMax() / salto) + 1 },
      (_, i) => i * salto,
    );
  });
  const trazo = () =>
    paso()
      .puntos.map((q, i) => `${i ? "L" : "M"}${X(q.m)} ${Y(q.l)}`)
      .join(" ");
  const ultimo = () => paso().puntos.at(-1);

  const enviar = (texto: string) => {
    if (c === "cuna") {
      const l = leerRondas(texto);
      if (!l.ok) return setError(l.error);
      setError("");
      setRondas(l.rondas);
      return r.cargar(trazarCuna(l.rondas));
    }
    if (c === "suave") {
      const l = leerNumeros(texto, {
        min: 1,
        max: 50,
        largoMin: 1,
        largoMax: 1,
      });
      if (!l.ok) return setError(l.error);
      setError("");
      const pasos = trazarSuave(rondas(), l.valores[0]! / 100);
      r.cargar(pasos);
      return r.irA(pasos.length - 1);
    }
    const l = leerNumeros(texto, {
      min: 0,
      max: 1000000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    const [n, k] = l.valores as [number, number];
    if (n < 2) return setError("Hacen falta al menos 2 expertos.");
    if (k > 1000) return setError("Prueba con k hasta 1000.");
    setError("");
    r.cargar(trazarCota(n, k));
  };
  const lineas = () =>
    CODIGO_CUNA[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const etiquetaSuelo = () =>
    paso().eps === 0.5
      ? `suelo, (½)^${paso().k}`
      : `suelo, (1 − ${dec(paso().eps)})^${paso().k}`;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Expertos, n" valor={String(paso().n)} />
        <Dato nombre="Errores del mejor, k" valor={String(paso().k)} />
        <Show when={paso().puntos.length > 0}>
          <Dato
            nombre="Errores del algoritmo, m"
            valor={String(ultimo()?.m ?? 0)}
            activa={paso().fase === "corre"}
          />
        </Show>
        <Dato
          nombre={
            c === "suave" ? `Cota con ε = ${dec(paso().eps)}` : "Cota de m"
          }
          valor={
            r.espera() || !(paso().verCruce || paso().fase === "cruce")
              ? "?"
              : dec(paso().cota, 1)
          }
          activa={paso().verCruce}
        />
      </div>

      <svg
        role="img"
        aria-label={`Techo que baja desde log₂ de ${paso().n} y suelo plano para k igual a ${paso().k}. Se cruzan en m igual a ${dec(paso().cota, 1)}.`}
        viewBox={`0 0 ${W()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={13} class="fill-muted-foreground text-[13px]">
          W
        </text>
        <line
          x1={IZQ}
          x2={IZQ}
          y1={ARRIBA}
          y2={ALTO - ABAJO}
          class="stroke-muted-foreground"
        />
        <line
          x1={IZQ}
          x2={W() - DER}
          y1={ALTO - ABAJO}
          y2={ALTO - ABAJO}
          class="stroke-muted-foreground"
        />
        <text
          x={IZQ - 6}
          y={ARRIBA + 12}
          text-anchor="end"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          {paso().n > 999 ? "n" : paso().n}
        </text>
        <For each={marcasX()}>
          {(m) => (
            <text
              x={X(m)}
              y={ALTO - 7}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {m}
            </text>
          )}
        </For>

        <Show when={paso().verSuelo}>
          <path
            d={`M${X(0)} ${Y(arriba())} L${finTecho().x} ${finTecho().y} L${X(0)} ${Y(piso())} Z`}
            class="fill-gold/10"
          />
          <line
            x1={IZQ}
            x2={W() - DER}
            y1={Y(piso())}
            y2={Y(piso())}
            stroke-width="2"
            class="stroke-foreground"
          />
          <text
            x={W() - DER}
            y={Y(piso()) + 18}
            text-anchor="end"
            class="fill-foreground text-[13px]"
          >
            {etiquetaSuelo()}
          </text>
        </Show>
        <line
          x1={X(0)}
          y1={Y(arriba())}
          x2={finTecho().x}
          y2={finTecho().y}
          stroke-width="2"
          class="stroke-foreground"
        />
        <text
          x={W() - DER}
          y={ARRIBA + 12}
          text-anchor="end"
          class="fill-foreground text-[13px]"
        >
          techo: baja con cada error
        </text>

        <Show when={paso().verCruce}>
          <line
            x1={finTecho().x}
            x2={finTecho().x}
            y1={finTecho().y}
            y2={ALTO - ABAJO}
            stroke-dasharray="3 3"
            stroke-width="1.5"
            class="stroke-gold"
          />
          <circle cx={finTecho().x} cy={finTecho().y} r="5" class="fill-gold" />
        </Show>

        <Show when={paso().puntos.length > 0}>
          <path
            d={trazo()}
            fill="none"
            stroke-width="2.5"
            class="stroke-gold"
          />
          <Vuelo
            x={() => X(ultimo()?.m ?? 0)}
            y={() => Y(ultimo()?.l ?? arriba())}
          >
            <circle
              r="7"
              class="fill-gold stroke-background"
              stroke-width="2"
            />
          </Vuelo>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Hacia la derecha, los errores del algoritmo. Hacia abajo, W se divide
        siempre igual por cada marca: la escala es de potencias de 2. El punto
        vive entre las dos líneas.
      </p>

      <Show
        when={c === "cuna"}
        fallback={
          <CampoDatos
            etiqueta={
              c === "cota"
                ? "Expertos n, errores del mejor k"
                : "Tu ε, en % (de 1 a 50)"
            }
            inicial={c === "cota" ? "1000, 10" : "20"}
            accion="Calcular"
            error={error}
            alEnviar={enviar}
            ejemplos={
              c === "cota"
                ? [
                    { nombre: "8 y 10", texto: "8, 10" },
                    { nombre: "Un millón y 0", texto: "1000000, 0" },
                  ]
                : [
                    { nombre: "ε = 5 %", texto: "5" },
                    { nombre: "ε = 50 %", texto: "50" },
                  ]
            }
          />
        }
      >
        <CampoDatos
          etiqueta={CAMPO_RONDAS}
          inicial={TEXTO_EJEMPLO}
          accion="Ejecutar"
          error={error}
          alEnviar={enviar}
          ejemplos={RONDAS_EJEMPLOS}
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

export default function EscenaEncierro(props: { capitulo: Capitulo }) {
  const barras = () =>
    props.capitulo === "techo" || props.capitulo === "suelo"
      ? props.capitulo
      : undefined;
  const cuna = () =>
    props.capitulo === "techo" || props.capitulo === "suelo"
      ? undefined
      : props.capitulo;
  return (
    <>
      <Show when={barras()}>{(c) => <Barras capitulo={c()} />}</Show>
      <Show when={cuna()}>{(c) => <Cuna capitulo={c()} />}</Show>
    </>
  );
}
