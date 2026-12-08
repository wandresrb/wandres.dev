/** @jsxImportSource @solidjs/web */
import { Show, createEffect, onSettled } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  TOPE_PYTHON,
  medirFuncion,
  trazarCosto,
} from "@lib/study/escenas/recursion";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { crearGraficaMedida, Medida } from "./alg-grafica";

export type Capitulo = "memoria" | "dos-llamadas";

export default function EscenaCostoRec(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const [error, setError] = createSignal("");
  const [n, setN] = createSignal(props.capitulo === "memoria" ? 1500 : 24);
  const r = usarPasos(
    () => raiz,
    () => trazarCosto(props.capitulo),
  );
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const dentro = () => Math.min(n(), paso().maximoN);
  const medida = () => medirFuncion(paso().funcion, dentro());

  const vista = (): Medida => ({
    forma: "linea",
    marcas: paso().marcas,
    ejeX: paso().log ? "n" : "tamaño de la entrada, n",
    ejeY: "cantidad",
    log: paso().log,
    compacto: true,
    series: [
      { nombre: "Llamadas", valores: paso().llamadas, tono: "heroe" },
      { nombre: "Marcos a la vez", valores: paso().marcos, tono: "base" },
    ],
    ...(oculto() ? { hasta: 0 } : {}),
  });

  createEffect(
    () => [grafica(), (() => paso().funcion)(), oculto()] as const,
    ([g]) => {
      g?.pintar(vista(), true, !reducido());
    },
  );

  onSettled(() => {
    if (!raiz || !lienzo) return;
    let vivo = true;
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    const tamano = new ResizeObserver(() => grafica()?.medir());
    tamano.observe(lienzo);
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(lienzo!));
    });
    return () => {
      vivo = false;
      tema.disconnect();
      tamano.disconnect();
      grafica()?.cerrar();
    };
  });

  const enviar = (t: string) => {
    const tope = paso().maximoN;
    const l = leerNumeros(t, { min: 1, max: tope, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
  };
  const lineas = () => paso().codigo.map((texto) => ({ texto, activa: false }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <p class="m-0 type-title">{paso().nombre}</p>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre={`Llamadas, n = ${dentro()}`}
          valor={oculto() ? "?" : medida().llamadas.toLocaleString("es")}
        />
        <Dato
          nombre={`Marcos a la vez, n = ${dentro()}`}
          valor={oculto() ? "?" : medida().marcos.toLocaleString("es")}
        />
      </div>

      <div
        ref={lienzo}
        role="img"
        aria-label={`${paso().nombre}. Con n = ${paso().marcas.at(-1)}: ${paso().llamadas.at(-1)} llamadas y ${paso().marcos.at(-1)} marcos a la vez.`}
        class="h-72 w-full sm:h-80"
      />

      <Show when={!oculto()}>
        <p class="m-0 type-body">
          {medida().marcos > TOPE_PYTHON
            ? `Con n = ${dentro()} no cabe: Python para por defecto cerca de ${TOPE_PYTHON.toLocaleString("es")} marcos.`
            : `Con n = ${dentro()} cabe en una pila de ${TOPE_PYTHON.toLocaleString("es")} marcos, el límite de Python por defecto.`}
        </p>
      </Show>

      <CampoDatos
        etiqueta={`Tu n, hasta ${paso().maximoN}`}
        inicial={String(n())}
        accion="Medir"
        error={error}
        alEnviar={enviar}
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
