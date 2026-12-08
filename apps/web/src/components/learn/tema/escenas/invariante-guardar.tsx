/** @jsxImportSource @solidjs/web */
import { createEffect, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  LECTURAS,
  guionGuardar,
  medidasGuardar,
  type PasoGuardar,
} from "@lib/study/escenas/invariantes-tablas";
import { Lateral } from "./comun";
import type { Medida, crearMedida } from "./ed-grafica";
import { Decir, usarRecorrido } from "./ed-recorrido";

const CODIGO = [
  "# guardar total",
  "cada cambio: c.total ← c.total ± precio",
  "cada lectura: devolver c.total",
  "# no guardarlo",
  "cada cambio: nada",
  "cada lectura: devolver suma(c.precios)",
];

export function InvarianteGuardar() {
  let raiz: HTMLDivElement | undefined;
  let el: HTMLDivElement | undefined;
  const medidas = medidasGuardar();
  const r = usarRecorrido<PasoGuardar>({
    raiz: () => raiz,
    inicial: guionGuardar,
    tiempo: 2600,
  });
  const hasta = () =>
    r.espera() ? r.pasos()[r.i() - 1]!.hasta : r.paso().hasta;
  const medida = (): Medida => ({
    forma: "linea",
    eje: LECTURAS,
    ejeNombre: "lecturas de total por cada 100 cambios",
    hasta: hasta(),
    series: [
      {
        nombre: "Guardar total",
        valores: medidas.map((m) => m.guardando),
        foco: true,
      },
      { nombre: "Sumar al leer", valores: medidas.map((m) => m.sumando) },
    ],
  });
  const etiqueta = () => {
    const vistas = medidas.slice(0, hasta());
    return `Pasos medidos según las lecturas. ${vistas
      .map(
        (m) =>
          `Con ${m.lecturas} lecturas: guardar ${m.guardando}, sumar ${m.sumando}.`,
      )
      .join(" ")}`;
  };
  const [grafica, setGrafica] = createSignal<ReturnType<typeof crearMedida>>();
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
  createEffect(
    () => ({ g: grafica(), m: medida() }),
    ({ g, m }) => {
      g?.pintar(m);
    },
  );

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
        class="h-[clamp(14rem,36dvh,22rem)] w-full"
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO.map((texto) => ({ texto }))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
