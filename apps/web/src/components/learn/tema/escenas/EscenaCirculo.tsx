/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarCancelan,
  trazarCuadrar,
  trazarOpuestos,
  trazarPotencias,
  verAjustado,
  verComplejo,
  verGrados,
  type PasoCancela,
  type PasoCirculo,
} from "@lib/study/escenas/fft";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Ejes, Flecha, PiezaPolar, Rotulo } from "./fft-partes";

export type Capitulo = "opuestos" | "potencias" | "cuadrar" | "cancelan";

type Linea = { texto: string; fases?: readonly string[] };

const CODIGOS: Record<Exclude<Capitulo, "cancelan">, Linea[]> = {
  opuestos: [
    { texto: "A(x)  = P(x²) + x · I(x²)", fases: ["inicio"] },
    { texto: "A(−x) = P(x²) − x · I(x²)", fases: ["inicio"] },
    { texto: "" },
    { texto: "para seguir partiendo:" },
    { texto: "    los cuadrados deben ser opuestos", fases: ["cuadra"] },
    { texto: "    si no lo son, se acabó", fases: ["atasco"] },
  ],
  potencias: [
    { texto: "función raices(n):" },
    { texto: "    ω ← cos(360° / n) + i · sen(360° / n)" },
    { texto: "    z ← 1" },
    { texto: "    para k desde 0 hasta n − 1:" },
    { texto: "        ω^k ← z", fases: ["potencia"] },
    { texto: "        z ← z × ω", fases: ["potencia", "vuelve"] },
    { texto: "# ω^(k + n/2) = −ω^k", fases: ["pares"] },
  ],
  cuadrar: [
    { texto: "función evaluar(puntos):" },
    { texto: "    si hay un solo punto:", fases: ["fin"] },
    { texto: "        terminar", fases: ["fin"] },
    { texto: "    cada x y −x comparten x²", fases: ["inicio"] },
    { texto: "    evaluar(sus cuadrados)", fases: ["cuadra"] },
  ],
};

const CODIGO_CANCELA: readonly Linea[] = [
  { texto: "función celda(d, n):" },
  { texto: "    s ← 0", fases: ["inicio"] },
  { texto: "    para k desde 0 hasta n − 1:" },
  { texto: "        s ← s + ω^(k × d)", fases: ["flecha"] },
  { texto: "    devolver s", fases: ["cierra"] },
];

const ALTO_MAX = 340;

function leerN(texto: string) {
  return leerNumeros(texto, { min: 2, max: 16, largoMin: 1, largoMax: 1 });
}

function trazar(c: Capitulo, datos: readonly number[]): PasoCirculo[] {
  if (c === "opuestos") return trazarOpuestos(datos[0]!, datos[1]!);
  if (c === "potencias") return trazarPotencias(datos[0]!);
  return trazarCuadrar(datos[0]!);
}

export default function EscenaCirculo(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Show when={c !== "cancelan" && c} fallback={<Cancelan />} keyed>
      {(capitulo) => <Circulo capitulo={capitulo} />}
    </Show>
  );
}

function Circulo(props: { capitulo: Exclude<Capitulo, "cancelan"> }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazar(c, c === "opuestos" ? [1, 2] : [8]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const alto = () => Math.min(lienzo(), ALTO_MAX);
  const cx = () => lienzo() / 2;
  const cy = () => alto() / 2;
  const radio = () => Math.min(alto() / 2 - 26, lienzo() / 2 - 40);
  const unidad = () => radio() / paso().escala;

  const grupos = createMemo(() => {
    const vistos = new Map<string, { k: number; cuantos: number }>();
    for (const q of paso().piezas.slice(0, paso().visibles)) {
      const a = 2 * Math.PI * q.giros;
      const clave = `${Math.round(q.radio * Math.cos(a) * 1e4)}|${Math.round(q.radio * Math.sin(a) * 1e4)}`;
      const g = vistos.get(clave);
      if (g) g.cuantos += 1;
      else vistos.set(clave, { k: q.k, cuantos: 1 });
    }
    return new Map([...vistos.values()].map((g) => [g.k, g.cuantos]));
  });
  const xDe = (g: number, rr: number) =>
    cx() + rr * unidad() * Math.cos(2 * Math.PI * g);
  const yDe = (g: number, rr: number) =>
    cy() - rr * unidad() * Math.sin(2 * Math.PI * g);

  const enviar = (texto: string) => {
    if (c === "opuestos") {
      const l = leerNumeros(texto, {
        min: 1,
        max: 4,
        largoMin: 2,
        largoMax: 2,
      });
      if (!l.ok) return setError(l.error);
      if (l.valores[0] === l.valores[1])
        return setError("Elige dos números distintos.");
      setError("");
      return r.cargar(trazar(c, l.valores));
    }
    const l = leerN(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(c, l.valores));
  };
  const lineas = () =>
    CODIGOS[c].map((l) => ({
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
        <Show
          when={c === "potencias"}
          fallback={
            <>
              <Dato
                nombre="Puntos distintos"
                valor={String(paso().distintos)}
                activa={paso().fase === "cuadra"}
              />
              <Dato nombre="Veces al cuadrado" valor={String(paso().nivel)} />
            </>
          }
        >
          <Dato
            nombre="k"
            valor={String(paso().activa ?? paso().n)}
            activa={paso().fase === "potencia"}
          />
          <Dato
            nombre="ω^k"
            valor={paso().valor ? verAjustado(paso().valor!, 10) : "—"}
          />
          <Dato nombre="Giro de ω" valor={verGrados(360 / paso().n)} />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Plano complejo con ${paso().distintos} puntos distintos. ${paso().texto}`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Ejes ancho={lienzo()} alto={alto()} cx={cx()} cy={cy()} />
        <circle
          cx={cx()}
          cy={cy()}
          r={unidad()}
          fill="none"
          stroke-dasharray={c === "opuestos" ? "4 4" : undefined}
          stroke-width="1.5"
          class="stroke-muted-foreground"
        />
        <Show when={c !== "opuestos"}>
          <Rotulo x={cx() + radio() + 8} y={cy() - 6} texto="1" ancla="start" />
          <Rotulo x={cx() - radio() - 8} y={cy() - 6} texto="−1" ancla="end" />
          <Rotulo x={cx() + 8} y={cy() - radio() - 8} texto="i" ancla="start" />
          <Rotulo
            x={cx() + 8}
            y={cy() + radio() + 18}
            texto="−i"
            ancla="start"
          />
        </Show>
        <For each={paso().pares ?? []}>
          {([p, q]) => {
            const a = () => paso().piezas[p]!;
            const b = () => paso().piezas[q]!;
            return (
              <line
                x1={xDe(a().giros, a().radio)}
                y1={yDe(a().giros, a().radio)}
                x2={xDe(b().giros, b().radio)}
                y2={yDe(b().giros, b().radio)}
                stroke-width="1.5"
                stroke-dasharray="5 4"
                class="stroke-foreground/60"
              />
            );
          }}
        </For>
        <For keyed={false} each={paso().piezas}>
          {(q) => {
            const cuantos = () => grupos().get(q().k);
            const foco = () => paso().activa === q().k;
            const texto = () =>
              (cuantos() ?? 0) > 1 && !paso().mundo
                ? `× ${cuantos()}`
                : q().etiqueta;
            const a = () => 2 * Math.PI * q().giros;
            return (
              <Show when={q().k < paso().visibles}>
                <PiezaPolar
                  cx={cx()}
                  cy={cy()}
                  giros={q().giros}
                  radio={q().radio * unidad()}
                  radial={foco()}
                >
                  <circle
                    r={foco() ? 9 : 7}
                    class={foco() ? "fill-gold" : "fill-foreground"}
                  />
                  <Show when={cuantos()}>
                    <text
                      x={paso().mundo ? 0 : -24 * Math.cos(a())}
                      y={paso().mundo ? -14 : 24 * Math.sin(a())}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-current font-mono text-[13px] font-semibold"
                    >
                      {texto()}
                    </text>
                  </Show>
                </PiezaPolar>
              </Show>
            );
          }}
        </For>
      </svg>

      <CampoDatos
        etiqueta={
          c === "opuestos"
            ? "Dos números positivos, de 1 a 4"
            : "n, cuántas raíces, de 2 a 16"
        }
        inicial={c === "opuestos" ? "1, 2" : "8"}
        accion="Colocar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          c === "opuestos"
            ? [
                { nombre: "2, 3", texto: "2, 3" },
                { nombre: "1, 4", texto: "1, 4" },
              ]
            : c === "potencias"
              ? [
                  { nombre: "n = 4", texto: "4" },
                  { nombre: "n = 16", texto: "16" },
                ]
              : [
                  { nombre: "n = 16", texto: "16" },
                  { nombre: "n = 4", texto: "4" },
                  { nombre: "n = 6, no es potencia de 2", texto: "6" },
                ]
        }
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

const ALTO_CANCELA = 280;
const MARGEN = 30;

function Cancelan() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCancela>(
    () => raiz,
    () => trazarCancelan(8),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;

  const encuadre = createMemo(() => {
    const d = paso().d;
    const camino = r
      .pasos()
      .filter((p) => p.d === d)
      .at(-1)!.camino;
    const xs = camino.map((z) => z.re);
    const ys = camino.map((z) => z.im);
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
    const e = Math.min(
      72,
      (lienzo() - 2 * MARGEN) / Math.max(x1 - x0, 1e-9),
      (ALTO_CANCELA - 2 * MARGEN) / Math.max(y1 - y0, 1e-9),
    );
    return { e, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 };
  });
  const xDe = (re: number) =>
    lienzo() / 2 + (re - encuadre().mx) * encuadre().e;
  const yDe = (im: number) =>
    ALTO_CANCELA / 2 - (im - encuadre().my) * encuadre().e;

  const enviar = (texto: string) => {
    const l = leerN(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarCancelan(l.valores[0]!));
  };
  const lineas = () =>
    CODIGO_CANCELA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const ultima = () => paso().camino.length - 2;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="d" valor={String(paso().d)} />
        <Dato
          nombre="Flechas"
          valor={`${paso().camino.length - 1} de ${paso().n}`}
        />
        <Dato
          nombre="Suma"
          valor={verAjustado(paso().suma, 10)}
          activa={paso().fase === "cierra"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Suma de ${paso().n} raíces con d = ${paso().d}. Llevas ${paso().camino.length - 1} flechas y la suma va en ${verComplejo(paso().suma)}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO_CANCELA}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={paso().camino.slice(1)}>
          {(z, k) => {
            const desde = () => paso().camino[k]!;
            return (
              <Flecha
                x1={xDe(desde().re)}
                y1={yDe(desde().im)}
                x2={xDe(z().re)}
                y2={yDe(z().im)}
                tono={k === ultima() ? "gold" : "foreground"}
              />
            );
          }}
        </For>
        <circle
          cx={xDe(0)}
          cy={yDe(0)}
          r="6"
          stroke-width="2"
          class="fill-background stroke-foreground"
        />
        <Rotulo x={xDe(0)} y={yDe(0) + 22} texto="0" />
      </svg>

      <CampoDatos
        etiqueta="n, cuántas raíces, de 2 a 16"
        inicial="8"
        accion="Sumar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "n = 4", texto: "4" },
          { nombre: "n = 16", texto: "16" },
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
