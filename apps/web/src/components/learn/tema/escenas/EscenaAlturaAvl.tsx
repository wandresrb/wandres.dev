/** @jsxImportSource @solidjs/web */
import { createEffect, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  guionMedida,
  type CapituloMedida,
  type PasoMedida,
} from "@lib/study/escenas/avl-medida";
import { Lateral } from "./comun";
import type { Medida, crearMedida } from "./ed-grafica";
import { Decir, usarRecorrido } from "./ed-recorrido";

const CODIGO = {
  reconstruir: [
    "para cada clave en orden_creciente:",
    "    insertar(raíz, clave)",
    "    contar los nodos que tocó",
  ],
  altura: [
    "para cada n, para cada orden_de_llegada:",
    "    construir el árbol con n claves",
    "    medir altura(raíz)",
  ],
};

export type Capitulo = CapituloMedida;

export default function EscenaAlturaAvl(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let el: HTMLDivElement | undefined;
  const [grafica, setGrafica] = createSignal<ReturnType<typeof crearMedida>>();
  const r = usarRecorrido<PasoMedida>({
    raiz: () => raiz,
    inicial: () => guionMedida(props.capitulo),
    tiempo: 2600,
  });

  onSettled(() => {
    let vivo = true;
    void import("./ed-grafica").then(({ crearMedida }) => {
      if (vivo && el) setGrafica(crearMedida(el));
    });
    return () => {
      vivo = false;
      grafica()?.destruir();
    };
  });

  const medida = (): Medida =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()).medida : r.paso().medida;
  createEffect(
    () => ({ g: grafica(), m: medida() }),
    ({ g, m }) => {
      g?.pintar(m);
    },
  );

  const etiqueta = () => {
    const m = medida();
    const series = m.series
      .map((s) => `${s.nombre}: ${s.valores.join(", ")}`)
      .join(". ");
    return `${m.ejeNombre} (${m.eje.join(", ")}). ${series}.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        ref={el}
        role="img"
        aria-label={etiqueta()}
        class="h-[clamp(16rem,44dvh,28rem)] w-full"
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO[props.capitulo].map((texto) => ({ texto, activa: true }))
        }
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
