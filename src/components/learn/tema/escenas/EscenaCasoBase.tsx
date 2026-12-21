/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  CODIGO_BASE,
  basesDe,
  num,
  trazarBase,
  type PasoBase,
  type ProblemaBase,
} from "@lib/study/escenas/recursion";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Selector } from "./rec-partes";

export type Capitulo = "suma" | "elegir";

const FILA = 56;
const FICHA_MAX = 46;

export default function EscenaCasoBase(props: { capitulo: Capitulo }) {
  const elegir = props.capitulo === "elegir";
  let raiz: HTMLDivElement | undefined;
  const [a, setA] = createSignal<readonly number[]>([4, 7, 2]);
  const [problema, setProblema] = createSignal<ProblemaBase>(
    elegir ? "producto" : "suma",
  );
  const [base, setBase] = createSignal("correcta");
  const [error, setError] = createSignal("");

  const bases = () => basesDe(problema(), a());
  const valorBase = () =>
    (base() === "correcta"
      ? bases().find((b) => b.correcta)
      : bases().find((b) => !b.correcta))!;
  const correr = (preguntar: boolean): PasoBase[] =>
    trazarBase(a(), problema(), valorBase().valor, preguntar);
  const r = usarPasos(
    () => raiz,
    () => correr(true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;

  const filas = createMemo(() =>
    Array.from({ length: paso().ultimo + 1 }, (_, i) => i),
  );
  const alto = () => filas().length * FILA + 6;
  const ficha = () =>
    Math.min(FICHA_MAX, (lienzo() - 150) / Math.max(1, a().length));
  const xDe = (k: number) => k * ficha();
  const yDe = (i: number) => i * FILA + 4;
  const respuesta = (i: number) => {
    if (r.espera() && i === paso().ultimo) return undefined;
    return paso().respuestas[i];
  };
  const texto = (i: number) => {
    const v = respuesta(i);
    if (v === undefined) return "?";
    const c = paso().cuentas[i];
    return c ? `${c} = ${num(v)}` : num(v);
  };

  const enviar = (t: string) => {
    const l = leerNumeros(t, { largoMin: 1, largoMax: 5, min: -9, max: 9 });
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
    flush();
    r.cargar(correr(false));
  };

  const lineas = () => {
    const activa = !r.espera()
      ? { baja: 1, base: 2, sube: 3, fin: undefined }[paso().fase]
      : undefined;
    return CODIGO_BASE[problema()](valorBase().nombre).map((t, k) => ({
      texto: t,
      activa: k === activa,
    }));
  };
  const mal = () =>
    paso().fase === "fin" && paso().respuestas[0] !== paso().real;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Responde la función"
          valor={
            paso().respuestas[0] === undefined
              ? "·"
              : num(paso().respuestas[0]!)
          }
          activa={paso().fase === "fin"}
        />
        <Dato nombre="Respuesta correcta" valor={num(paso().real)} />
      </div>

      <svg
        role="img"
        aria-label={`El mismo problema en ${filas().length} tamaños, del array completo al más pequeño. Fila activa: ${paso().i}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={filas()}>
          {(i) => (
            <g>
              <For each={a()}>
                {(v, k) => (
                  <Show when={k() >= i}>
                    <rect
                      x={xDe(k()) + 2}
                      y={yDe(i)}
                      width={ficha() - 4}
                      height={FILA - 12}
                      rx="9"
                      stroke-width="1.5"
                      data-foco={
                        paso().i === i && k() === i && paso().fase !== "fin"
                          ? ""
                          : undefined
                      }
                      class="escena-cubeta transition-colors duration-200"
                    />
                    <text
                      x={xDe(k()) + ficha() / 2}
                      y={yDe(i) + (FILA - 12) / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-current font-mono text-[16px] font-semibold"
                    >
                      {num(v)}
                    </text>
                  </Show>
                )}
              </For>
              <Show when={i === a().length}>
                <rect
                  x={xDe(a().length) - ficha() + 2}
                  y={yDe(i)}
                  width={ficha() - 4}
                  height={FILA - 12}
                  rx="9"
                  stroke-width="1.5"
                  stroke-dasharray="4 4"
                  data-foco={paso().i === i ? "" : undefined}
                  class="escena-cubeta"
                />
                <text
                  x={xDe(a().length) - ficha() - 8}
                  y={yDe(i) + (FILA - 12) / 2}
                  text-anchor="end"
                  dominant-baseline="central"
                  class="fill-muted-foreground text-[13px]"
                >
                  sin valores
                </text>
              </Show>
              <text
                x={lienzo()}
                y={yDe(i) + (FILA - 12) / 2}
                text-anchor="end"
                dominant-baseline="central"
                class={[
                  "font-mono text-[15px] font-semibold",
                  respuesta(i) === undefined
                    ? "fill-muted-foreground"
                    : "fill-foreground",
                ]}
              >
                {texto(i)}
              </text>
            </g>
          )}
        </For>
        <Vuelo
          x={() => xDe(a().length) + 8}
          y={() => yDe(paso().i) + (FILA - 12) / 2}
        >
          <path
            d={
              paso().fase === "baja" || paso().fase === "base"
                ? "M-6 -7 H6 L0 7 Z"
                : "M-6 7 H6 L0 -7 Z"
            }
            class="fill-gold"
          />
        </Vuelo>
      </svg>

      <Show when={mal()}>
        <p class="m-0 type-body font-semibold text-destructive">
          El caso base no respondía su pregunta, y todo lo de arriba lo heredó.
        </p>
      </Show>

      <div class="flex flex-col gap-3 border-t border-border pt-3">
        <Show when={elegir}>
          <Selector
            etiqueta="El problema"
            opciones={[
              { id: "suma", nombre: "Suma" },
              { id: "producto", nombre: "Producto" },
              { id: "mayor", nombre: "Mayor valor" },
            ]}
            valor={problema}
            alElegir={(v) => {
              setProblema(v);
              setBase("correcta");
              flush();
              r.cargar(correr(true));
            }}
          />
        </Show>
        <Selector
          etiqueta="Prueba el caso base"
          opciones={bases().map((b) => ({
            id: b.correcta ? "correcta" : "otra",
            nombre: b.nombre,
          }))}
          valor={() => (base() === "correcta" ? "correcta" : "otra")}
          alElegir={(v) => {
            setBase(v);
            flush();
            r.cargar(correr(false));
          }}
        />
      </div>

      <CampoDatos
        etiqueta="Tu array"
        inicial="4, 7, 2"
        accion="Resolver"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Negativos", texto: "-4, -7" },
          { nombre: "Un valor", texto: "6" },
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
