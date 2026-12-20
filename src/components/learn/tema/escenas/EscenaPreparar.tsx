/** @jsxImportSource @solidjs/web */
import {
  For,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  medirConstruir,
  medirElegir,
  medirPeor,
  type PasoMedido,
} from "@lib/study/escenas/cadenas-sufijos";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "peor" | "construir" | "elegir";

const CODIGOS: Record<Capitulo, readonly string[]> = {
  peor: [
    "para m en 25, 50, 100, 200, 400:",
    "    t ← n letras a y una b",
    "    p ← m letras a y una b",
    "    contar comparaciones de cada método",
  ],
  construir: [
    "para n en 100, 200, 400, 800:",
    "    t ← n letras al azar",
    "    ordenar sufijos comparando letras",
    "    ordenar sufijos con el doblado",
  ],
  elegir: [
    "para cada consulta p:",
    "    kmp ← kmp + costo de la tabla + costo de buscar p",
    "    arreglo ← arreglo + costo de contar p",
    "# el arreglo empieza con el costo de construirlo",
  ],
};

const NOTAS: Record<Capitulo, string> = {
  peor: "Comparaciones contadas en este navegador.",
  construir:
    "Contado en este navegador. Letras comparadas contra pares de números comparados. La escala sube de 10 en 10.",
  elegir:
    "Contado en este navegador, sobre un texto al azar de 4 letras distintas. La escala sube de 10 en 10.",
};

const CAMPOS: Record<
  Capitulo,
  {
    etiqueta: string;
    inicial: string;
    accion: string;
    limites: Parameters<typeof leerNumeros>[1];
    ejemplos: { nombre: string; texto: string }[];
  }
> = {
  peor: {
    etiqueta: "Letras a del texto, de 500 a 4000",
    inicial: "1000",
    accion: "Medir",
    limites: { min: 500, max: 4000, largoMin: 1, largoMax: 1 },
    ejemplos: [
      { nombre: "500", texto: "500" },
      { nombre: "4000", texto: "4000" },
    ],
  },
  construir: {
    etiqueta: "Letras distintas del texto, de 1 a 26",
    inicial: "1",
    accion: "Medir",
    limites: { min: 1, max: 26, largoMin: 1, largoMax: 1 },
    ejemplos: [
      { nombre: "Solo una letra", texto: "1" },
      { nombre: "Cuatro, como el ADN", texto: "4" },
      { nombre: "26", texto: "26" },
    ],
  },
  elegir: {
    etiqueta: "Letras del texto y del patrón",
    inicial: "5000, 20",
    accion: "Medir",
    limites: { min: 5, max: 10000, largoMin: 2, largoMax: 2 },
    ejemplos: [
      { nombre: "Texto corto", texto: "1000, 20" },
      { nombre: "Texto largo", texto: "10000, 20" },
    ],
  },
};

function medir(c: Capitulo, v: readonly number[]): PasoMedido[] {
  if (c === "peor") return medirPeor(v[0]!);
  if (c === "construir") return medirConstruir(v[0]!);
  return medirElegir(v[0]!, v[1]!);
}

const INICIALES: Record<Capitulo, readonly number[]> = {
  peor: [1000],
  construir: [1],
  elegir: [5000, 20],
};

export default function EscenaPreparar(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const r = usarPasos<PasoMedido>(
    () => raiz,
    () => medir(c, INICIALES[c]),
  );
  const paso = r.paso;
  const [error, setError] = createSignal("");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();

  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: "linea",
      marcas: p.marcas,
      ejeX: p.ejeX,
      ejeY: p.ejeY,
      compacto: true,
      log: c !== "peor",
      hasta: p.hasta,
      series: p.series,
    };
  });

  let pintada: unknown;
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      const m = medida();
      const clave = r.pasos();
      return [g, m, clave] as const;
    },
    (next) => {
      if (!next) return;
      const [g, m, clave] = next;
      g.pintar(m, clave !== pintada, !reducido());
      pintada = clave;
    },
  );

  onSettled(() => {
    if (!lienzo) return;
    const nodo = lienzo;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(nodo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(nodo));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, CAMPOS[c].limites);
    if (!l.ok) return setError(l.error);
    if (c === "elegir") {
      const [n, m] = l.valores as [number, number];
      if (n < 1000) return setError("El texto necesita al menos 1000 letras.");
      if (m > 50) return setError("El patrón llega hasta 50 letras.");
    }
    setError("");
    r.cargar(medir(c, l.valores));
  };

  const lineas = () =>
    CODIGOS[c].map((texto) => ({ texto, activa: !r.espera() }));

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

      <div
        ref={lienzo}
        role="img"
        aria-label="Operaciones medidas de cada método. Las cifras están arriba."
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <p class="m-0 type-caption text-muted-foreground">{NOTAS[c]}</p>

      <CampoDatos
        etiqueta={CAMPOS[c].etiqueta}
        inicial={CAMPOS[c].inicial}
        accion={CAMPOS[c].accion}
        error={error}
        alEnviar={enviar}
        ejemplos={CAMPOS[c].ejemplos}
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
