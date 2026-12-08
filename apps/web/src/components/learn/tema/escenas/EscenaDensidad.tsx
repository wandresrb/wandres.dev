/** @jsxImportSource @solidjs/web */
import { createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { miles } from "@lib/study/escenas/bfs";
import { trazarCosto, type TipoCosto } from "@lib/study/escenas/dijkstra";
import { Lateral, reducido } from "./comun";
import { Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { CLASE_RAIZ, NOTA } from "./dijkstra-partes";
import { Selector } from "./rec-partes";

const CODIGO = [
  "para cada V de 125 a 1000:",
  "    g ← grafo con V vértices",
  "    contar operaciones de dijkstra(g) con heap",
  "    contar operaciones de dijkstra(g) con array",
];

export default function EscenaDensidad() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [tipo, setTipo] = createSignal<TipoCosto>("mapa");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const r = usarPasos(
    () => raiz,
    () => trazarCosto("mapa"),
  );
  const paso = r.paso;
  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: "linea",
      marcas: p.marcas,
      ejeX: "Vértices",
      ejeY: "Operaciones",
      series: p.series,
      log: true,
      compacto: true,
      hasta: p.hasta,
    };
  });
  let pintada = "";
  createEffect(
    () => ({ g: grafica(), m: medida(), clave: tipo() }),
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
  const lineas = () =>
    CODIGO.map((texto, k) => ({ texto, activa: !r.espera() && k >= 2 }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Selector
        etiqueta="Cómo es el grafo"
        opciones={[
          { id: "mapa", nombre: "Un mapa: 3 calles por cruce" },
          { id: "denso", nombre: "Denso: el peor caso para el heap" },
        ]}
        valor={tipo}
        alElegir={(t) => {
          setTipo(t);
          r.cargar(trazarCosto(t));
        }}
      />
      <div
        ref={lienzo}
        role="img"
        aria-label={`Operaciones según los vértices, con heap y con array. Con ${paso().V} vértices: heap ${paso().heap}, array ${paso().array}.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="V" valor={miles(paso().V)} />
        <Dato nombre="E" valor={miles(paso().E)} />
        <Dato
          nombre="Heap"
          valor={miles(paso().heap)}
          activa={paso().heap < paso().array}
        />
        <Dato
          nombre="Array"
          valor={miles(paso().array)}
          activa={paso().array < paso().heap}
        />
      </div>
      <p class={NOTA}>
        Ejecutado en tu navegador: cada comparación del heap y cada casilla
        leída cuentan una operación. El eje vertical multiplica por 10 en cada
        marca.
      </p>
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
