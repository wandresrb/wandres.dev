/** @jsxImportSource @solidjs/web */
import { For, createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  REGIONES_MIN,
  leerPesos,
  trazarDigitos,
  trazarEncontrar,
  trazarPesosCosto,
  type PasoCurva,
} from "@lib/study/escenas/reduccion-y-np";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "encontrar" | "digitos" | "pesos";

const REGIONES_MAX = 13;

const CODIGOS: Record<Capitulo, readonly string[]> = {
  encontrar: [
    "para n regiones y 2n fronteras:",
    "    v ← comparaciones de verificar(certificado)",
    "    e ← coloraciones que prueba la fuerza bruta",
  ],
  digitos: [
    "función repartir(números):",
    "    meta ← suma / 2",
    "    para cada número x:",
    "        para s desde meta hasta x:",
    "            llega[s] ← llega[s] o llega[s − x]",
    "    devolver llega[meta]",
  ],
  pesos: [
    "para f en 1, 10, 100, 1000, 10000:",
    "    G2 ← transformar(G con pesos × f)",
    "    a ← costo de transformar + bfs(G2)",
    "    b ← costo de dijkstra(G con pesos × f)",
  ],
};

const NOTAS: Record<Capitulo, string> = {
  encontrar:
    "Contado en este navegador, sobre mapas que sí tienen coloración. La escala sube de 10 en 10.",
  digitos:
    "Celdas contadas en este navegador hasta 10⁴; el peor caso es una cuenta. La escala sube de 10 en 10.",
  pesos:
    "Pasos contados en este navegador sobre tu grafo. La escala sube de 10 en 10.",
};

const MEDIDA: Record<Capitulo, string> = {
  encontrar:
    "Comparaciones de verificar y coloraciones probadas al encontrar, según las regiones. Las cifras están arriba.",
  digitos:
    "Celdas de la tabla según el tamaño de los números. Las cifras están arriba.",
  pesos:
    "Pasos de BFS con transformar y de Dijkstra según los pesos. Las cifras están arriba.",
};

const INICIAL: Record<Capitulo, string> = {
  encontrar: "12",
  digitos: "30",
  pesos: "0->1 3, 0->2 1, 2->1 1",
};

function trazar(c: Capitulo, dato: string): PasoCurva[] {
  if (c === "encontrar") return trazarEncontrar(Number(dato));
  if (c === "digitos") return trazarDigitos(Number(dato));
  const l = leerPesos(dato);
  if (!l.ok) throw new Error(l.error);
  return trazarPesosCosto(l.grafo);
}

export default function EscenaCostoNp(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const r = usarPasos<PasoCurva>(
    () => raiz,
    () => trazar(c, INICIAL[c]),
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
      log: true,
      hasta: p.hasta,
      series: p.series,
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
    if (c === "pesos") {
      const l = leerPesos(texto);
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazar(c, texto));
    }
    const [min, max] =
      c === "encontrar" ? [REGIONES_MIN + 2, REGIONES_MAX] : [20, 40];
    const l = leerNumeros(texto, { min, max, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(c, String(l.valores[0])));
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
        aria-label={MEDIDA[c]}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <p class="m-0 type-caption text-muted-foreground">{NOTAS[c]}</p>

      <CampoDatos
        etiqueta={
          c === "encontrar"
            ? `Hasta cuántas regiones, de ${REGIONES_MIN + 2} a ${REGIONES_MAX}`
            : c === "digitos"
              ? "Cuántos números, de 20 a 40"
              : "Tu grafo con pesos de 1 a 6"
        }
        inicial={INICIAL[c]}
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={
          c === "encontrar"
            ? [
                { nombre: "Hasta 9", texto: "9" },
                { nombre: "Hasta 13", texto: "13" },
              ]
            : c === "digitos"
              ? [
                  { nombre: "20 números", texto: "20" },
                  { nombre: "40 números", texto: "40" },
                ]
              : [
                  {
                    nombre: "Pesos altos",
                    texto: "0->1 6, 0->2 5, 2->1 1",
                  },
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
