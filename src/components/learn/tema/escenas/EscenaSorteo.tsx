/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, createUniqueId } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  leerBits,
  trazarArrepentimiento,
  trazarBoost,
  trazarCuidado,
  trazarDuelo,
  trazarPiedra,
  trazarRonda,
  type Bit,
  type Escenario,
  type FaseSorteo,
  type PasoSorteo,
  type Tira,
} from "@lib/study/escenas/pesos-multiplicativos";
import { Elegir, LienzoMedida } from "./costo-comun";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Rayado } from "./pesos-partes";

export type Capitulo =
  | "ronda"
  | "duelo"
  | "arrepentimiento"
  | "por-ronda"
  | "boost"
  | "juego"
  | "cuidado";

type Linea = { texto: string; fases?: readonly FaseSorteo[] };

const HEDGE: Linea[] = [
  { texto: "función hedge(n, ε):" },
  { texto: "    w[0..n − 1] ← 1", fases: ["reparto"] },
  { texto: "    en cada ronda:" },
  { texto: "        W ← suma de w", fases: ["reparto"] },
  { texto: "        i ← experto sorteado, con w[i] / W", fases: ["sortea"] },
  { texto: "        predecir lo que diga i", fases: ["sortea"] },
  { texto: "        recibir la respuesta real y", fases: ["fallan", "juega"] },
  { texto: "        para cada i con p[i] ≠ y:", fases: ["corta", "juega"] },
  { texto: "            w[i] ← w[i] × (1 − ε)", fases: ["corta", "juega"] },
];

const MEDIR: Linea[] = [
  { texto: "para cada T:" },
  { texto: "    ε ← √(ln n / T)", fases: ["mide"] },
  { texto: "    M ← suma de F en las T rondas", fases: ["mide"] },
  { texto: "    k ← errores del mejor experto", fases: ["mide"] },
  { texto: "    arrepentimiento ← M − k", fases: ["mide"] },
];

const CODIGO: Record<Capitulo, Linea[]> = {
  ronda: HEDGE,
  duelo: [
    ...HEDGE.slice(0, 6),
    { texto: "        y ← la que da el F mayor", fases: ["juega"] },
    ...HEDGE.slice(7),
  ],
  arrepentimiento: MEDIR,
  "por-ronda": [
    ...MEDIR,
    { texto: "    por ronda ← (M − k) / T", fases: ["mide"] },
  ],
  boost: [
    { texto: "w[1..m] ← 1 / m", fases: ["reparto"] },
    { texto: "en cada ronda:" },
    { texto: "    h ← mejor regla simple para w", fases: ["clasifica"] },
    { texto: "    e ← peso de lo que h falla", fases: ["clasifica"] },
    { texto: "    subir w de lo mal clasificado", fases: ["sube"] },
    { texto: "    dividir w entre su suma", fases: ["sube"] },
    { texto: "devolver el voto de todas las h", fases: ["fin"] },
  ],
  juego: [
    { texto: "en cada ronda:" },
    { texto: "    a ← mezcla de A; b ← mezcla de B", fases: ["juega"] },
    { texto: "    para cada jugada i de A:", fases: ["juega"] },
    { texto: "        wA[i] ← wA[i] × (1 − ε × pérdida)", fases: ["juega"] },
    { texto: "    lo mismo para B", fases: ["juega"] },
    { texto: "# se mira el promedio de las mezclas" },
  ],
  cuidado: [
    { texto: "en cada ronda:" },
    { texto: "    pesos multiplicativos, como siempre", fases: ["mide"] },
    { texto: "    dividir w entre su suma", fases: ["mide"] },
    { texto: "    para cada i:", fases: ["fin"] },
    { texto: "        w[i] ← máx(w[i], suelo)", fases: ["fin"] },
  ],
};

const ETIQUETA: Partial<Record<Capitulo, { campo: string; accion: string }>> = {
  ronda: { campo: "Expertos que fallan (0, 1 o 2)", accion: "Probar" },
  duelo: { campo: "Tus respuestas reales", accion: "Ejecutar" },
  arrepentimiento: {
    campo: "Número de expertos, de 2 a 1000",
    accion: "Medir",
  },
  "por-ronda": { campo: "Número de expertos, de 2 a 1000", accion: "Medir" },
  boost: {
    campo: "Etiquetas de los 6 ejemplos: 1 es +, 0 es −",
    accion: "Ejecutar",
  },
  juego: { campo: "ε en %, de 1 a 50", accion: "Jugar" },
  cuidado: { campo: "Suelo, en % de W (de 1 a 20)", accion: "Medir" },
};

const INICIAL: Record<Capitulo, string> = {
  ronda: "0, 2",
  duelo: "0 1 0 1 1 1 0 0",
  arrepentimiento: "16",
  "por-ronda": "16",
  boost: "1 1 0 0 1 1",
  juego: "5",
  cuidado: "1",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  ronda: [
    { nombre: "Solo E0", texto: "0" },
    { nombre: "Los tres", texto: "0, 1, 2" },
  ],
  duelo: [
    { nombre: "Alterna", texto: "0 1 0 1 0 1 0 1" },
    { nombre: "Siempre 1", texto: "1 1 1 1 1 1" },
  ],
  arrepentimiento: [
    { nombre: "2 expertos", texto: "2" },
    { nombre: "1000 expertos", texto: "1000" },
  ],
  "por-ronda": [
    { nombre: "2 expertos", texto: "2" },
    { nombre: "1000 expertos", texto: "1000" },
  ],
  boost: [
    { nombre: "Un solo corte", texto: "1 1 1 0 0 0" },
    { nombre: "Alterna", texto: "1 0 1 0 1 0" },
  ],
  juego: [
    { nombre: "ε = 1 %", texto: "1" },
    { nombre: "ε = 50 %", texto: "50" },
  ],
  cuidado: [
    { nombre: "Suelo 5 %", texto: "5" },
    { nombre: "Suelo 20 %", texto: "20" },
  ],
};

const ESCENARIOS: { id: Escenario; nombre: string }[] = [
  { id: "adversario", nombre: "Adversario" },
  { id: "uno-bueno", nombre: "Uno es bueno" },
  { id: "nadie", nombre: "Nadie es bueno" },
];

const ALTO_TIRA = 48;
const Y_TITULO = 16;
const HUECO_TIRA = 40;

const totalDe = (t: Tira) => t.segs.reduce((a, s) => a + s.valor, 0);

function partes(t: Tira, W: number) {
  const total = totalDe(t);
  let x = 0;
  return t.segs.map((s) => {
    const ancho = (s.valor * W) / total;
    const parte = { ...s, x, ancho, cuota: s.valor / total };
    x += ancho;
    return parte;
  });
}

export default function EscenaSorteo(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  const hueco = `rayas-${createUniqueId()}`;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [escenario, setEscenario] = createSignal<Escenario>("adversario");
  const [n, setN] = createSignal(16);

  const medir = (e: Escenario, cuantos: number) =>
    trazarArrepentimiento(
      e,
      cuantos,
      c === "por-ronda" ? "por-ronda" : "total",
    );
  const primeros = (): PasoSorteo[] => {
    if (c === "ronda") return trazarRonda();
    if (c === "duelo") return trazarDuelo();
    if (c === "boost") return trazarBoost();
    if (c === "juego") return trazarPiedra();
    if (c === "cuidado") return trazarCuidado();
    return medir("adversario", 16);
  };
  const r = usarPasos(() => raiz, primeros);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const conTiros = () => paso().tiros !== undefined;
  const yTira = (i: number) =>
    (conTiros() ? 34 : 24) + i * (ALTO_TIRA + HUECO_TIRA);
  const alto = createMemo(() => yTira(paso().tiras.length - 1) + ALTO_TIRA + 8);

  const enviar = (texto: string) => {
    if (c === "duelo") {
      const l = leerBits(texto);
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazarDuelo(l.bits));
    }
    if (c === "boost") {
      const l = leerBits(texto, 6);
      if (!l.ok) return setError(l.error);
      if (l.bits.length !== 6) return setError("Escribe 6 etiquetas.");
      setError("");
      return r.cargar(trazarBoost(l.bits as Bit[]));
    }
    if (c === "ronda") {
      const l = leerNumeros(texto, {
        min: 0,
        max: 2,
        largoMin: 1,
        largoMax: 3,
      });
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazarRonda([...new Set(l.valores)].sort()));
    }
    const limite =
      c === "juego" ? [1, 50] : c === "cuidado" ? [1, 20] : [2, 1000];
    const l = leerNumeros(texto, {
      min: limite[0]!,
      max: limite[1]!,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    const v = l.valores[0]!;
    if (c === "juego") return r.cargar(trazarPiedra(v / 100));
    if (c === "cuidado") return r.cargar(trazarCuidado(v));
    setN(v);
    r.cargar(medir(escenario(), v));
  };
  const elegir = (e: Escenario) => {
    setEscenario(e);
    r.cargar(medir(e, n()));
  };

  const lineas = () =>
    CODIGO[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const medible = c === "arrepentimiento" || c === "por-ronda";
  const clave = () =>
    medible
      ? `${escenario()}-${n()}`
      : `${paso().curva?.forma}-${paso().curva?.series.length}`;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={medible}>
        <Elegir
          etiqueta="Qué partida se mide"
          opciones={ESCENARIOS}
          actual={escenario}
          alElegir={elegir}
        />
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <Show when={paso().tiras.length > 0}>
        <svg
          role="img"
          aria-label={paso()
            .tiras.map(
              (t) =>
                `${t.titulo}: ${partes(t, 100)
                  .map(
                    (s) =>
                      `${s.nombre} ${Math.round(s.cuota * 100)} %${s.falla ? ", falla" : ""}`,
                  )
                  .join("; ")}`,
            )
            .join(". ")}
          viewBox={`0 0 ${W()} ${alto()}`}
          class="h-auto w-full text-foreground"
        >
          <Rayado id={hueco} />
          <For keyed={false} each={paso().tiras}>
            {(t, i) => (
              <g>
                <text
                  x={0}
                  y={yTira(i) - Y_TITULO + 8}
                  class="fill-muted-foreground text-[13px]"
                >
                  {t().titulo}
                </text>
                <For keyed={false} each={partes(t(), W())}>
                  {(s) => (
                    <g>
                      <rect
                        x={s().x}
                        y={yTira(i)}
                        width={s().ancho}
                        height={ALTO_TIRA}
                        stroke-width="1.5"
                        fill={s().falla ? `url(#${hueco})` : undefined}
                        class={[
                          "transition-all duration-500",
                          s().falla
                            ? "stroke-destructive"
                            : "fill-gold/25 stroke-gold",
                        ]}
                      />
                      <Show when={s().ancho >= s().nombre.length * 8 + 6}>
                        <text
                          x={s().x + s().ancho / 2}
                          y={yTira(i) + 20}
                          text-anchor="middle"
                          class="fill-current font-mono text-[13px] font-semibold"
                        >
                          {s().nombre}
                        </text>
                        <text
                          x={s().x + s().ancho / 2}
                          y={yTira(i) + 38}
                          text-anchor="middle"
                          class="fill-muted-foreground font-mono text-[13px]"
                        >
                          {Math.round(s().cuota * 100)} %
                        </text>
                      </Show>
                    </g>
                  )}
                </For>
              </g>
            )}
          </For>
          <Show when={conTiros()}>
            <For keyed={false} each={paso().tiros}>
              {(u) => (
                <circle
                  cx={u() * W()}
                  cy={yTira(0) + ALTO_TIRA - 4}
                  r="2.5"
                  class="fill-foreground"
                />
              )}
            </For>
          </Show>
        </svg>
      </Show>

      <Show when={paso().curva}>
        {(curva) => (
          <LienzoMedida
            medida={curva}
            clave={clave}
            etiqueta={() =>
              paso()
                .datos.map((d) => `${d.nombre}: ${d.valor}`)
                .join(". ")
            }
          />
        )}
      </Show>

      <Show when={ETIQUETA[c]}>
        {(e) => (
          <CampoDatos
            etiqueta={e().campo}
            inicial={INICIAL[c]}
            accion={e().accion}
            error={error}
            alEnviar={enviar}
            ejemplos={EJEMPLOS[c]}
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
