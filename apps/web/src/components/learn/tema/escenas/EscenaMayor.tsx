/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarMayor,
  trazarPrueba,
  type FaseMayor,
  type PasoMayor,
} from "@lib/study/escenas/invariante";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "roto" | "invariante" | "prueba";

const MEJOR: { texto: string; fases?: readonly FaseMayor[] }[] = [
  { texto: "función mayor(a):" },
  { texto: "    m ← a[0]", fases: ["inicio"] },
  { texto: "    i ← 1", fases: ["inicio"] },
  { texto: "    mientras i < longitud(a):", fases: ["llegada"] },
  { texto: "        si a[i] > m:", fases: ["compara"] },
  { texto: "            m ← a[i]", fases: ["actualiza"] },
  { texto: "        i ← i + 1", fases: ["avanza"] },
  { texto: "    devolver m", fases: ["fin"] },
];

const COMPANERO: typeof MEJOR = [
  { texto: "función mayor(a):" },
  { texto: "    m ← 0", fases: ["inicio"] },
  {
    texto: "    para i desde 0 hasta longitud(a) − 1:",
    fases: ["llegada", "avanza"],
  },
  { texto: "        si a[i] > m:", fases: ["compara"] },
  { texto: "            m ← a[i]", fases: ["actualiza"] },
  { texto: "    devolver m", fases: ["fin"] },
];

const INICIAL: Record<Capitulo, string> = {
  roto: "3, 1, 2",
  invariante: "3, 8, 5, 9, 2",
  prueba: "3, 8, 5, 9, 2",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  roto: [
    { nombre: "5, 9", texto: "5, 9" },
    { nombre: "7, 7, 7", texto: "7, 7, 7" },
    { nombre: "12, 40, 3", texto: "12, 40, 3" },
  ],
  invariante: [
    { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5" },
    { nombre: "Al revés", texto: "5, 4, 3, 2, 1" },
    { nombre: "Negativos", texto: "-4, -7, -2" },
  ],
  prueba: [
    { nombre: "Solo sube", texto: "1, 2, 3, 4" },
    { nombre: "Nunca sube", texto: "9, 4, 2, 1" },
  ],
};

const CELDA_MAX = 84;
const ALTO = 196;

function trazar(a: readonly number[], c: Capitulo): PasoMayor[] {
  if (c === "roto") return trazarMayor(a, "desde-cero");
  if (c === "prueba") return trazarPrueba(a);
  return trazarMayor(a, "correcta", a.length > 2 ? [1, 3] : []);
}

export default function EscenaMayor(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const leer = (texto: string) => leerNumeros(texto, { largoMin: 2 });
  const primero = leer(INICIAL[props.capitulo]);
  const r = usarPasos(
    () => raiz,
    () => trazar(primero.ok ? primero.valores : [], props.capitulo),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const a = () => paso().a;
  const celda = createMemo(() =>
    Math.min(CELDA_MAX, (ancho() - 56) / a().length),
  );
  const x0 = () => (ancho() - 40 - celda() * a().length) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const visto = () => Math.min(paso().i, a().length);
  const real = () => Math.max(...a());

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(l.valores, props.capitulo));
  };

  const bloque = () => (props.capitulo === "roto" ? COMPANERO : MEJOR);
  const lineas = () =>
    bloque().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const veredicto = () => {
    if (paso().fase !== "fin" || props.capitulo !== "roto") return undefined;
    return paso().m === real()
      ? `Con este array acierta. Sigue buscando: hay arrays que lo rompen.`
      : `Lo atrapaste: devuelve ${paso().m} y el mayor es ${real()}.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="i"
          valor={String(paso().i)}
          activa={paso().fase === "avanza"}
        />
        <Dato
          nombre="m"
          valor={String(paso().m)}
          activa={paso().fase === "actualiza"}
        />
        <Dato
          nombre="El mayor de lo visto"
          valor={paso().mayorVisto?.toString() ?? "nada visto"}
        />
        <Show
          when={props.capitulo !== "prueba"}
          fallback={
            <Dato nombre="longitud(a) − i" valor={String(paso().quedan)} />
          }
        >
          <Dato
            nombre="¿Coinciden?"
            valor={paso().cumple ? "Sí" : "No"}
            activa={paso().cumple}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Array de ${a().length} valores. Visto hasta la posición ${visto() - 1}. m vale ${paso().m}.`}
        viewBox={`0 0 ${ancho() - 40} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={a()}>
          {(v, k) => {
            const alto = () => Math.min(88, celda() - 4);
            const mira = () =>
              k() === paso().i &&
              (paso().fase === "compara" || paso().fase === "actualiza");
            return (
              <g>
                <rect
                  x={xDe(k()) + 2}
                  y={36}
                  width={celda() - 4}
                  height={alto()}
                  rx="10"
                  stroke-width="1.5"
                  data-foco={mira() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xDe(k()) + celda() / 2}
                  y={36 + alto() / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[18px] font-semibold"
                >
                  {v}
                </text>
                <text
                  x={xDe(k()) + celda() / 2}
                  y={20}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[13px]"
                >
                  {k()}
                </text>
              </g>
            );
          }}
        </For>
        <rect
          x={xDe(0) + 2}
          y={Math.min(88, celda() - 4) + 44}
          width={Math.max(0, celda() * visto() - 4)}
          height={8}
          rx="4"
          class="fill-gold transition-[width] duration-300"
        />
        <Vuelo x={() => xDe(paso().i) + celda() / 2} y={() => 156}>
          <path d="M0 -8 L7 4 L-7 4 Z" class="fill-gold" />
          <text
            y={24}
            text-anchor="middle"
            class="fill-foreground font-mono text-[15px] font-semibold"
          >
            i
          </text>
        </Vuelo>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        La franja dorada es lo ya visto: {visto()}{" "}
        {visto() === 1 ? "valor" : "valores"} de {a().length}.
      </p>

      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL[props.capitulo]}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[props.capitulo]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={veredicto()}>
          <p class="m-0 type-body font-semibold">{veredicto()}</p>
        </Show>
      </Lateral>
    </div>
  );
}
