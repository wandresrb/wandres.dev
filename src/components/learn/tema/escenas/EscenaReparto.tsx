/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  ENTRADAS_ESPERADO,
  ENTRADAS_REGLA,
  pasosEsperado,
  pasosExtremos,
  pasosIntrosort,
  pasosReduccion,
  pasosReglas,
  type EntradaEsperado,
  type EntradaRegla,
  type Metrica,
  type PasoReparto,
} from "@lib/study/escenas/quicksort";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo =
  "extremos" | "reglas" | "reduccion" | "esperado" | "introsort";

const METRICAS: { id: Metrica; nombre: string }[] = [
  { id: "comparaciones", nombre: "Comparaciones" },
  { id: "profundidad", nombre: "Altura de la pila" },
];

const OPCIONES: Partial<Record<Capitulo, { id: string; nombre: string }[]>> = {
  extremos: METRICAS,
  reglas: ENTRADAS_REGLA,
  esperado: ENTRADAS_ESPERADO,
};

const AZAR = [
  "función partir_al_azar(a, lo, hi):",
  "    r ← entero al azar entre lo y hi",
  "    intercambiar a[r] y a[hi]",
  "    devolver partir(a, lo, hi)",
];

const CODIGO: Record<Capitulo, { lineas: string[]; activas: number[] }> = {
  extremos: {
    lineas: [
      "para cada n de 125 a 2000:",
      "    a ← array ordenado de n valores",
      "    contar en quicksort(a, 0, n − 1)",
      "    a ← array con el mejor reparto",
      "    contar en quicksort(a, 0, n − 1)",
    ],
    activas: [2, 4],
  },
  reglas: { lineas: AZAR, activas: [1, 2] },
  esperado: { lineas: AZAR, activas: [1] },
  reduccion: {
    lineas: [
      "función pasos(n):",
      "    k ← 0",
      "    mientras n > 1:",
      "        n ← n × 3/4",
      "        k ← k + 1",
      "    devolver k",
    ],
    activas: [3, 4],
  },
  introsort: {
    lineas: [
      "función introsort(a, lo, hi, nivel):",
      "    si hi − lo + 1 ≤ 16:",
      "        insercion(a, lo, hi)",
      "        devolver",
      "    si nivel = 0:",
      "        heapsort(a, lo, hi)",
      "        devolver",
      "    p ← partir(a, lo, hi)",
      "    introsort(a, lo, p − 1, nivel − 1)",
      "    introsort(a, p + 1, hi, nivel − 1)",
    ],
    activas: [4, 5],
  },
};

const LEER_N = (texto: string) =>
  leerNumeros(texto, { min: 2, max: 1000000, largoMin: 1, largoMax: 1 });

export default function EscenaReparto(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const c = props.capitulo;
  const opciones = OPCIONES[c];
  const [opcion, setOpcion] = createSignal(opciones?.[0]?.id ?? "");
  const [semilla, setSemilla] = createSignal(1);
  const [n, setN] = createSignal(1000);
  const [error, setError] = createSignal("");

  const pasosDe = (): PasoReparto[] => {
    if (c === "extremos") return pasosExtremos(opcion() as Metrica);
    if (c === "reglas") return pasosReglas(opcion() as EntradaRegla);
    if (c === "reduccion") return pasosReduccion(n());
    if (c === "esperado")
      return pasosEsperado(opcion() as EntradaEsperado, semilla());
    return pasosIntrosort();
  };
  const r = usarPasos<PasoReparto>(() => raiz, pasosDe);
  const paso = r.paso;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();

  const hasta = createMemo(() => {
    const h = paso().hasta;
    return h !== undefined && r.espera() ? h - 1 : h;
  });
  const medida = createMemo<Medida>(() => {
    const p = paso();
    const h = hasta();
    return {
      forma: p.forma,
      marcas: p.marcas,
      ejeX: p.ejeX,
      ejeY: p.ejeY,
      series: p.series,
      compacto: p.log === true,
      ...(p.log ? { log: true } : {}),
      ...(h === undefined ? {} : { hasta: h }),
    };
  });

  let pintada = "";
  createEffect(
    () => {
      const g = grafica();
      if (!g) return undefined;
      const m = medida();
      const clave = `${opcion()}:${semilla()}:${n()}:${c === "esperado" ? r.i() : ""}`;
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

  const elegir = (id: string) => {
    setOpcion(id);
    flush();
    r.cargar(pasosDe());
  };
  const otrosDados = () => {
    setSemilla(semilla() + 1);
    flush();
    r.cargar(pasosDe());
  };
  const enviar = (texto: string) => {
    const l = LEER_N(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    flush();
    r.cargar(pasosDe());
  };

  const lineas = () =>
    CODIGO[c].lineas.map((texto, k) => ({
      texto,
      activa: !r.espera() && CODIGO[c].activas.includes(k),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={opciones}>
        <div role="group" aria-label="Qué se mide" class="flex flex-wrap gap-2">
          <For each={opciones}>
            {(o) => (
              <button
                type="button"
                aria-pressed={opcion() === o.id ? "true" : "false"}
                class={opcion() === o.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(o.id)}
              >
                {o.nombre}
              </button>
            )}
          </For>
          <Show when={c === "esperado"}>
            <button type="button" class={BOTON} onClick={otrosDados}>
              Otros dados
            </button>
          </Show>
        </div>
      </Show>

      <div
        ref={lienzo}
        role="img"
        aria-label={`${paso().ejeY} según ${paso().ejeX}: ${paso()
          .series.map((s) => s.nombre)
          .join(", ")}. Los números están debajo.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={r.espera() && d().oculto ? "?" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <Show when={c === "reduccion"}>
        <CampoDatos
          etiqueta="Tu n"
          inicial="1000"
          accion="Calcular"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "Un millón", texto: "1000000" },
            { nombre: "16", texto: "16" },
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
