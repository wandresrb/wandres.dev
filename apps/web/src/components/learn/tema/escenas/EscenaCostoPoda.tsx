/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  OBJETIVO_AZAR,
  trazarAzar,
  trazarMedidaReinas,
  trazarRegex,
  type PasoMedida,
} from "@lib/study/escenas/vuelta-atras";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "reinas" | "azar" | "regex";

const CODIGOS: Record<Capitulo, readonly { texto: string; clave?: string }[]> =
  {
    reinas: [
      { texto: "para n desde 4 hasta 8:", clave: "cuenta" },
      { texto: "    con ← colocaciones de explorar(0)", clave: "cuenta" },
      { texto: "    sin ← colocaciones sin es_compatible", clave: "cuenta" },
    ],
    azar: [
      { texto: "para cada tamaño n:", clave: "mide" },
      {
        texto: `    azar ← promedio de f sobre 20 entradas, objetivo ${OBJETIVO_AZAR}`,
        clave: "mide",
      },
      { texto: "    peor ← f sobre n unos, objetivo n + 1", clave: "mide" },
    ],
    regex: [
      { texto: "función grupo(i):  # (a+)+b", clave: "anidado" },
      { texto: "    j ← tras todas las a desde i", clave: "anidado" },
      { texto: "    para fin desde j hasta i + 1:", clave: "anidado" },
      { texto: "        si texto[fin] = b: devolver sí", clave: "anidado" },
      { texto: "        si grupo(fin): devolver sí", clave: "anidado" },
      { texto: "    devolver no", clave: "anidado" },
    ],
  };

const NOTAS: Record<Capitulo, string> = {
  reinas:
    "Colocaciones contadas en este navegador. La escala sube de 10 en 10.",
  azar: `Llamadas contadas en este navegador, con números de 1 a 20 y objetivo ${OBJETIVO_AZAR}. La escala sube de 10 en 10.`,
  regex:
    "Pasos contados en este navegador, sobre trozos cada vez más largos de tu texto. La escala sube de 10 en 10.",
};

const MEDIDA: Record<Capitulo, string> = {
  reinas:
    "Colocaciones con y sin poda según n, medidas. Las cifras están arriba.",
  azar: "Llamadas al azar y en la peor entrada según el tamaño, medidas. Las cifras están arriba.",
  regex:
    "Pasos de cada patrón según las letras, medidos. Las cifras están arriba.",
};

const MAYOR_INICIAL = 14;
const TEXTO_INICIAL = "a".repeat(16);
const LETRAS_MAX = 20;

function trazar(c: Capitulo, dato: string): PasoMedida[] {
  if (c === "reinas") return trazarMedidaReinas();
  if (c === "azar") return trazarAzar(Number(dato));
  return trazarRegex(dato);
}

export default function EscenaCostoPoda(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const inicial = c === "regex" ? TEXTO_INICIAL : String(MAYOR_INICIAL);
  const r = usarPasos<PasoMedida>(
    () => raiz,
    () => trazar(c, inicial),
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
    if (c === "regex") {
      const limpio = texto.trim();
      if (limpio.length < 2 || limpio.length > LETRAS_MAX)
        return setError(`Escribe entre 2 y ${LETRAS_MAX} letras.`);
      setError("");
      return r.cargar(trazar(c, limpio));
    }
    const l = leerNumeros(texto, { min: 6, max: 18, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(c, String(l.valores[0])));
  };

  const lineas = () =>
    CODIGOS[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && paso().lineas.includes(l.clave ?? ""),
    }));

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

      <Show when={c === "azar"}>
        <CampoDatos
          etiqueta="Hasta cuántos números, de 6 a 18"
          inicial={inicial}
          accion="Medir"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "Hasta 10", texto: "10" },
            { nombre: "Hasta 18", texto: "18" },
          ]}
        />
      </Show>
      <Show when={c === "regex"}>
        <CampoDatos
          etiqueta={`Tu texto, hasta ${LETRAS_MAX} letras`}
          inicial={inicial}
          accion="Medir"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "Doce a y una b", texto: "aaaaaaaaaaaab" },
            { nombre: "Veinte a", texto: "a".repeat(20) },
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
