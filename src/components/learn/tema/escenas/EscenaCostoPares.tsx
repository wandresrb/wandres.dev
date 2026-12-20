/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarCubo,
  trazarCuenta,
  trazarDensidad,
  type PasoGrafica,
} from "@lib/study/escenas/todos-los-pares";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "cubo" | "densidad" | "cuenta";

interface Linea {
  texto: string;
  claves?: readonly string[];
}

const CODIGOS: Record<Capitulo, readonly Linea[]> = {
  cubo: [
    { texto: "para k desde 0 hasta n − 1:", claves: ["cuenta"] },
    { texto: "    para i desde 0 hasta n − 1:", claves: ["cuenta"] },
    { texto: "        para j desde 0 hasta n − 1:", claves: ["cuenta"] },
    { texto: "            pasos ← pasos + 1  # V³ veces", claves: ["cuenta"] },
  ],
  densidad: [
    { texto: "para cada número de aristas E:", claves: ["mide"] },
    {
      texto: "    g ← grafo al azar de V vértices y E aristas",
      claves: ["mide"],
    },
    { texto: "    contar pasos de floyd_warshall(g)", claves: ["mide"] },
    {
      texto: "    contar pasos de dijkstra desde cada vértice",
      claves: ["mide"],
    },
    { texto: "# heap: ⌈log₂ V⌉ pasos por operación" },
  ],
  cuenta: [
    { texto: "floyd_warshall ← V³", claves: ["floyd", "fin"] },
    { texto: "dijkstra ← V · (V + E) · ⌈log₂ V⌉", claves: ["dijkstra", "fin"] },
    { texto: "bellman_ford ← V · V · E", claves: ["bellman", "fin"] },
  ],
};

const NOTAS: Record<Capitulo, string> = {
  cubo: "Pasos contados en este navegador, sobre grafos al azar con 3V aristas y con todas las posibles.",
  densidad:
    "Pasos contados en este navegador. Cada punto es una ejecución real sobre un grafo al azar.",
  cuenta:
    "Esto es una cuenta con las fórmulas, no una medida. La escala sube de 10 en 10.",
};

const MEDIDA: Record<Capitulo, string> = {
  cubo: "Pasos de Floyd-Warshall según el número de vértices, medidos. Los datos están en las cifras de abajo.",
  densidad:
    "Pasos de Floyd-Warshall y de Dijkstra desde cada vértice según las aristas, medidos. Las cifras están abajo.",
  cuenta:
    "Pasos que cuesta cada algoritmo con esta red. Las cifras están abajo.",
};

const V_INICIAL = 40;

function trazar(c: Capitulo, datos: readonly number[]) {
  if (c === "cubo") return trazarCubo();
  if (c === "densidad") return trazarDensidad(datos[0]!);
  return trazarCuenta(datos[0]!, datos[1]!);
}

export default function EscenaCostoPares(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const r = usarPasos<PasoGrafica>(
    () => raiz,
    () => trazar(c, c === "cuenta" ? [1000, 3000] : [V_INICIAL]),
  );
  const paso = r.paso;
  const [error, setError] = createSignal("");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();

  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: p.forma,
      marcas: p.marcas,
      ejeX: p.ejeX,
      ejeY: p.ejeY,
      compacto: true,
      hasta: p.hasta,
      series: p.series,
      ...(p.log ? { log: true } : {}),
    };
  });

  let pintada: unknown;
  createEffect(
    () => ({ g: grafica(), m: medida(), clave: r.pasos() }),
    ({ g, m, clave }) => {
      if (!g) return;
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
    if (c === "densidad") {
      const l = leerNumeros(texto, {
        min: 10,
        max: 60,
        largoMin: 1,
        largoMax: 1,
      });
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazar(c, l.valores));
    }
    const l = leerNumeros(texto.replaceAll(/(\d)\s(?=\d{3}\b)/g, "$1"), {
      min: 2,
      max: 100_000_000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    const [V, E] = l.valores as [number, number];
    if (V > 100_000) return setError("Usa una V de hasta 100 000.");
    if (E > V * (V - 1))
      return setError(`Con ${V} vértices caben hasta ${V * (V - 1)} aristas.`);
    setError("");
    r.cargar(trazar(c, [V, E]));
  };

  const lineas = () =>
    CODIGOS[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.claves?.includes(paso().clave) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        class={[
          "flex items-stretch gap-2",
          c === "cuenta" ? "flex-col sm:flex-row" : "flex-wrap",
        ]}
      >
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <div
        ref={lienzo}
        role="img"
        aria-label={MEDIDA[c]}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <p class="m-0 type-caption text-muted-foreground">{NOTAS[c]}</p>

      <Show when={c === "densidad"}>
        <CampoDatos
          etiqueta="Número de vértices V, de 10 a 60"
          inicial={String(V_INICIAL)}
          accion="Medir"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "V = 20", texto: "20" },
            { nombre: "V = 60", texto: "60" },
          ]}
        />
      </Show>
      <Show when={c === "cuenta"}>
        <CampoDatos
          etiqueta="Tu red: V y E"
          inicial="1000, 3000"
          accion="Calcular"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "Disperso", texto: "1000, 3000" },
            { nombre: "Denso", texto: "1000, 900000" },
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
