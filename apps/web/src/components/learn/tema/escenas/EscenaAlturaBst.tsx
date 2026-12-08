/** @jsxImportSource @solidjs/web */
import { createEffect, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  guionAltura,
  guionEstructuras,
  type PasoAltura,
} from "@lib/study/escenas/arbol-busqueda";
import { Lateral } from "./comun";
import type { Medida, crearMedida } from "./ed-grafica";
import { Decir, usarRecorrido } from "./ed-recorrido";

const CODIGO = {
  altura: [
    "para cada clave en orden_de_llegada:",
    "    insertar(raíz, clave)",
    "medir altura(raíz)",
  ],
  comparar: [
    "para cada estructura:",
    "    meter 1.000 claves mezcladas",
    "    contar buscar e insertar",
  ],
};

export type Capitulo = keyof typeof CODIGO;

export default function EscenaAlturaBst(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let el: HTMLDivElement | undefined;
  const [grafica, setGrafica] = createSignal<ReturnType<typeof crearMedida>>();
  const r = usarRecorrido<PasoAltura>({
    raiz: () => raiz,
    inicial: () =>
      props.capitulo === "altura" ? guionAltura() : guionEstructuras(),
    tiempo: 2200,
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
    const hasta = m.hasta ?? m.eje.length;
    const series = m.series
      .map((s) => `${s.nombre}: ${s.valores.slice(0, hasta).join(", ")}`)
      .join(". ");
    return `${m.ejeNombre} (${m.eje.slice(0, hasta).join(", ")}). ${series}.`;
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
