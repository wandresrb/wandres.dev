/** @jsxImportSource @solidjs/web */
import { createEffect, createMemo, createSignal, onSettled } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { dec } from "@lib/study/escenas/programacion-lineal";
import {
  MUESTRAS,
  trazarPivotes,
} from "@lib/study/escenas/programacion-lineal-dual";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

const TOPE_INICIAL = 10;
const MIN = 5;
const MAX = 12;

const CODIGO = [
  "para n en 2, 3, 4, …:",
  "    d ← pasos de símplex en el cubo aplastado",
  "    r ← pasos de símplex, media de 20 programas al azar",
];

export default function EscenaPivotes() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarPivotes(TOPE_INICIAL),
  );
  const paso = r.paso;
  const [error, setError] = createSignal("");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();

  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: "linea",
      marcas: p.medida.n,
      ejeX: "Variables",
      ejeY: "Pasos",
      log: true,
      compacto: true,
      hasta: p.pregunta && r.espera() ? p.hasta - 1 : p.hasta,
      series: [
        { nombre: "Cubo aplastado", valores: p.medida.dificil, tono: "heroe" },
        { nombre: "Al azar", valores: p.medida.azar, tono: "base" },
      ],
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
    const l = leerNumeros(texto, {
      min: MIN,
      max: MAX,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarPivotes(l.valores[0]!));
  };

  const oculto = () => Boolean(r.espera());

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Variables" valor={String(paso().n)} />
        <Dato
          nombre="Cubo aplastado"
          valor={oculto() ? "?" : String(paso().dificil)}
          activa={!oculto()}
        />
        <Dato
          nombre="Al azar, media"
          valor={oculto() ? "?" : dec(paso().azar)}
        />
      </div>

      <div
        ref={lienzo}
        role="img"
        aria-label="Pasos del método símplex según el número de variables, en el cubo aplastado y en programas al azar. Las cifras están arriba."
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <p class="m-0 type-caption text-muted-foreground">
        Contado en este navegador, con {MUESTRAS} programas al azar por tamaño.
        La escala sube de 10 en 10.
      </p>

      <CampoDatos
        etiqueta={`Hasta cuántas variables, de ${MIN} a ${MAX}`}
        inicial={String(TOPE_INICIAL)}
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Hasta 7", texto: "7" },
          { nombre: "Hasta 12", texto: "12" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO.map((texto) => ({ texto, activa: !oculto() }))}
      >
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
