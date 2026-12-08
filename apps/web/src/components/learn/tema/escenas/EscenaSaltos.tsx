/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarContar,
  trazarLlamadas,
  trazarUltimo,
  type Camino,
  type PasoSaltos,
} from "@lib/study/escenas/programacion-dinamica";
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

export type Capitulo = "contar" | "ultimo" | "llamadas" | "memoria";

type Linea = { texto: string; clave?: string };

const CODIGO_CONTAR: Linea[] = [
  { texto: "función contar(p, camino):", clave: "inicio" },
  { texto: "    si p = n:" },
  { texto: "        anotar camino", clave: "anota" },
  { texto: "        devolver", clave: "fin" },
  { texto: "    contar(p + 1, camino + [1])", clave: "uno" },
  { texto: "    si p + 2 ≤ n:" },
  { texto: "        contar(p + 2, camino + [2])", clave: "dos" },
];

const CODIGO_RECURSION: Linea[] = [
  { texto: "función escalera(n):" },
  { texto: "    si n ≤ 1:" },
  { texto: "        devolver 1", clave: "base" },
  { texto: "    devolver escalera(n − 1) + escalera(n − 2)", clave: "llama" },
];

const CODIGO_MEMORIA: Linea[] = [
  { texto: "función escalera(n, memo):" },
  { texto: "    si n ≤ 1:" },
  { texto: "        devolver 1", clave: "base" },
  { texto: "    si memo contiene n:" },
  { texto: "        devolver memo[n]", clave: "consulta" },
  {
    texto: "    r ← escalera(n − 1, memo) + escalera(n − 2, memo)",
    clave: "llama",
  },
  { texto: "    memo[n] ← r", clave: "guarda" },
  { texto: "    devolver r", clave: "fin" },
];

const LIMITES: Record<Capitulo, { min: number; max: number; inicial: number }> =
  {
    contar: { min: 1, max: 5, inicial: 3 },
    ultimo: { min: 2, max: 7, inicial: 5 },
    llamadas: { min: 2, max: 6, inicial: 5 },
    memoria: { min: 2, max: 6, inicial: 5 },
  };

const PELDANO = 26;
const FICHA = 12;
const TECHO = 44;
const RADIO = 10;

function trazar(c: Capitulo, n: number, guardar: boolean): PasoSaltos[] {
  if (c === "contar") return trazarContar(n);
  if (c === "ultimo") return trazarUltimo(n);
  return trazarLlamadas(n, guardar);
}

function Manera(props: { camino: Camino; marcar: boolean }) {
  const previos = () => props.camino.slice(0, -1).join(" + ");
  const ultimo = () => props.camino.at(-1);
  return (
    <li class="escena-estacion rounded-lg px-2 py-1 font-mono text-sm">
      <Show when={previos()}>{previos()} + </Show>
      <span
        class={props.marcar ? "font-semibold text-gold-text underline" : ""}
      >
        {ultimo()}
      </span>
    </li>
  );
}

export default function EscenaSaltos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const limite = LIMITES[props.capitulo];
  const [n, setN] = createSignal(limite.inicial);
  const [guardar, setGuardar] = createSignal(props.capitulo === "memoria");
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazar(props.capitulo, n(), guardar()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const fichas = () =>
    props.capitulo === "llamadas" || props.capitulo === "memoria";

  const lienzo = () => ancho() - 40;
  const tramo = () => Math.min(92, lienzo() / (paso().n + 1));
  const x0 = () => (lienzo() - tramo() * (paso().n + 1)) / 2;
  const centro = (k: number) => x0() + (k + 0.5) * tramo();
  const piso = () => TECHO + (paso().n + 1) * PELDANO;
  const alto = () => piso() + 20;
  const cima = (k: number) => piso() - (k + 1) * PELDANO;
  const peldanos = createMemo(() =>
    Array.from({ length: paso().n + 1 }, (_, k) => k),
  );

  const arco = (p: number, q: number) => {
    const altura = 22 + (q - p) * 16;
    const medio = (centro(p) + centro(q)) / 2;
    return `M ${centro(p)} ${cima(p)} Q ${medio} ${cima(q) - altura} ${centro(q)} ${cima(q)}`;
  };
  const saltos = createMemo(() => {
    let p = 0;
    return paso().camino.map((h) => {
      const de = p;
      p += h;
      return [de, p] as const;
    });
  });
  const montonDe = (k: number) => paso().veces[k] ?? 0;
  const yFicha = () => {
    const k = paso().peldano;
    return cima(k) - montonDe(k) * FICHA - RADIO - 3;
  };

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: limite.min,
      max: limite.max,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    r.cargar(trazar(props.capitulo, l.valores[0]!, guardar()));
  };

  const lineas = () => {
    const c = props.capitulo;
    const lista =
      c === "contar"
        ? CODIGO_CONTAR
        : guardar()
          ? CODIGO_MEMORIA
          : CODIGO_RECURSION;
    const fin = paso().linea === "fin" && c !== "contar" && !guardar();
    const activa = paso().linea === "suma" || fin ? "llama" : paso().linea;
    return lista.map((l) => ({
      texto: l.texto,
      activa: !oculto() && l.clave === activa,
    }));
  };
  const distintos = () => paso().veces.filter((v) => v > 0).length;
  const consultas = () => paso().lecturas.reduce((a, b) => a + b, 0);
  const rotulo = (k: number) =>
    oculto() && k === paso().n ? undefined : paso().rotulos[k];
  const descripcion = () =>
    fichas()
      ? `Escalera de ${paso().n} peldaños. ${paso().llamadas} llamadas repartidas en ${distintos()} peldaños.`
      : `Escalera de ${paso().n} peldaños. Camino en pantalla: ${paso().camino.join(" + ") || "ninguno"}.`;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Show when={props.capitulo === "contar"}>
          <Dato nombre="Peldaño" valor={String(paso().peldano)} />
          <Dato
            nombre="Maneras anotadas"
            valor={String(paso().hallados.length)}
            activa={paso().linea === "anota"}
          />
        </Show>
        <Show when={props.capitulo === "ultimo"}>
          <Dato
            nombre={`e(${paso().n - 1})`}
            valor={paso().desde1?.length ? String(paso().desde1!.length) : "?"}
          />
          <Dato
            nombre={`e(${paso().n - 2})`}
            valor={paso().desde2?.length ? String(paso().desde2!.length) : "?"}
          />
          <Dato
            nombre={`e(${paso().n})`}
            valor={rotulo(paso().n)?.toString() ?? "?"}
            activa={rotulo(paso().n) !== undefined}
          />
        </Show>
        <Show when={fichas()}>
          <Dato
            nombre="Llamadas"
            valor={oculto() ? "?" : String(paso().llamadas)}
          />
          <Dato nombre="Peldaños distintos" valor={String(distintos())} />
          <Show when={guardar()}>
            <Dato
              nombre="Consultas a la nota"
              valor={String(consultas())}
              activa={paso().linea === "consulta"}
            />
          </Show>
        </Show>
      </div>

      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={peldanos()}>
          {(k) => (
            <g>
              <rect
                x={x0() + k * tramo() + 1}
                y={cima(k)}
                width={tramo() - 2}
                height={piso() - cima(k)}
                rx="6"
                stroke-width="1.5"
                data-foco={k === paso().peldano && !oculto() ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={centro(k)}
                y={piso() + 15}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[13px]"
              >
                {k}
              </text>
              <Show when={rotulo(k) !== undefined}>
                <text
                  x={centro(k)}
                  y={cima(k) + 13}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-foreground font-mono text-[15px] font-semibold"
                >
                  {rotulo(k)}
                </text>
              </Show>
              <Show when={paso().notas[k] !== undefined}>
                <g>
                  <rect
                    x={centro(k) - Math.min(20, tramo() / 2 - 4)}
                    y={cima(k) + 5}
                    width={Math.min(40, tramo() - 8)}
                    height={22}
                    rx="5"
                    stroke-width="1.5"
                    class="fill-gold/25 stroke-gold"
                  />
                  <text
                    x={centro(k)}
                    y={cima(k) + 16}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[14px] font-semibold"
                  >
                    {paso().notas[k]}
                  </text>
                </g>
              </Show>
              <Show when={fichas()}>
                <For each={Array.from({ length: montonDe(k) }, (_, f) => f)}>
                  {(f) => (
                    <rect
                      x={centro(k) - Math.min(18, tramo() / 2 - 5)}
                      y={cima(k) - (f + 1) * FICHA}
                      width={Math.min(36, tramo() - 10)}
                      height={FICHA - 3}
                      rx="2"
                      stroke-width="1.5"
                      stroke-dasharray={
                        f >= montonDe(k) - (paso().lecturas[k] ?? 0)
                          ? "3 2"
                          : undefined
                      }
                      class={
                        f >= montonDe(k) - (paso().lecturas[k] ?? 0)
                          ? "fill-none stroke-gold"
                          : "fill-foreground/45"
                      }
                    />
                  )}
                </For>
              </Show>
            </g>
          )}
        </For>

        <For each={saltos()}>
          {([de, a], h) => (
            <path
              d={arco(de, a)}
              fill="none"
              stroke-width="2"
              class={
                h() === saltos().length - 1
                  ? "stroke-foreground"
                  : "stroke-foreground/40"
              }
            />
          )}
        </For>
        <For each={oculto() ? [] : (paso().origenes ?? [])}>
          {(o) => (
            <path
              d={arco(o, paso().n)}
              fill="none"
              stroke-width="2.5"
              stroke-dasharray={o === paso().n - 2 ? "6 4" : undefined}
              class="stroke-gold"
            />
          )}
        </For>

        <Vuelo x={() => centro(paso().peldano)} y={yFicha}>
          <circle r={RADIO} class="fill-gold" />
        </Vuelo>
      </svg>

      <Show when={props.capitulo === "contar"}>
        <ol
          aria-label="Maneras anotadas"
          class="m-0 flex min-h-8 list-none flex-wrap gap-1.5 p-0"
        >
          <For each={paso().hallados}>
            {(c) => <Manera camino={c} marcar={false} />}
          </For>
        </ol>
      </Show>

      <Show when={props.capitulo === "ultimo"}>
        <p class="m-0 type-caption text-muted-foreground">
          El número dentro de un peldaño dice cuántas maneras llegan a él.
        </p>
        <div class="grid gap-3 sm:grid-cols-2">
          <div class="flex flex-col gap-1">
            <span class="type-caption text-muted-foreground">
              Acaban con salto de 1
            </span>
            <ol class="m-0 flex min-h-8 list-none flex-wrap gap-1.5 p-0">
              <For each={paso().desde1}>
                {(c) => <Manera camino={c} marcar />}
              </For>
            </ol>
          </div>
          <div class="flex flex-col gap-1">
            <span class="type-caption text-muted-foreground">
              Acaban con salto de 2
            </span>
            <ol class="m-0 flex min-h-8 list-none flex-wrap gap-1.5 p-0">
              <For each={paso().desde2}>
                {(c) => <Manera camino={c} marcar />}
              </For>
            </ol>
          </div>
        </div>
      </Show>

      <Show when={fichas()}>
        <p class="m-0 type-caption text-muted-foreground">
          Cada llamada deja una ficha en su peldaño.
          <Show when={guardar()}>
            {" "}
            Una ficha punteada solo leyó la nota dorada del peldaño.
          </Show>
        </p>
      </Show>

      <Show when={props.capitulo === "memoria"}>
        <Selector
          etiqueta="Respuestas ya calculadas"
          opciones={[
            { id: "guardar", nombre: "Guardarlas" },
            { id: "olvidar", nombre: "Olvidarlas" },
          ]}
          valor={() => (guardar() ? "guardar" : "olvidar")}
          alElegir={(v) => {
            const g = v === "guardar";
            setGuardar(g);
            r.cargar(trazar(props.capitulo, n(), g));
          }}
        />
      </Show>

      <CampoDatos
        etiqueta={`Peldaños, de ${limite.min} a ${limite.max}`}
        inicial={String(limite.inicial)}
        accion="Subir"
        error={error}
        alEnviar={enviar}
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
