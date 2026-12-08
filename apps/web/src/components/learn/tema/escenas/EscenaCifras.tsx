/** @jsxImportSource @solidjs/web */
import { createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { miles, trazarCifras } from "@lib/study/escenas/mochila";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { CLASE_RAIZ, NOTA } from "./mochila-partes";

const CODIGO = [
  { texto: "para k desde 0 hasta 3:", clave: "mide" },
  { texto: "    llenar la tabla con n objetos y W · 10ᵏ", clave: "mide" },
  { texto: "    llenar la tabla con n + k objetos y W", clave: "mide" },
  { texto: "    contar las celdas de cada una", clave: "mide" },
  { texto: "tiempo ← celdas / 1 000 000 000 por segundo", clave: "calcula" },
];

export default function EscenaCifras() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [version, setVersion] = createSignal(0);
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const r = usarPasos(
    () => raiz,
    () => trazarCifras(30, 1000),
  );
  const paso = r.paso;
  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: "linea",
      marcas: [...p.marcas],
      ejeX: "Veces que añades",
      ejeY: "Celdas",
      series: [
        { nombre: "Una cifra más en W", valores: p.serieW, tono: "heroe" },
        { nombre: "Un objeto más", valores: p.serieN, tono: "base" },
      ],
      log: true,
      compacto: true,
      hasta: p.hasta,
    };
  });
  let pintada = -1;
  createEffect(
    () => ({ g: grafica(), m: medida(), clave: version() }),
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
    const l = leerNumeros(texto, {
      min: 1,
      max: 1000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    const [n, W] = l.valores as [number, number];
    if (n > 40) return setError("Hasta 40 objetos: la tabla corre de verdad.");
    setError("");
    setVersion(version() + 1);
    r.cargar(trazarCifras(n, W));
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.clave === paso().linea,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div
        ref={lienzo}
        role="img"
        aria-label={`Celdas de la tabla. Con W = ${paso().textoW}: ${paso().textoCeldas} celdas. Con objetos de más: ${miles(paso().celdasN)}.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="W" valor={paso().textoW} />
        <Dato nombre="Cifras de W" valor={String(paso().cifras)} />
        <Dato
          nombre="Celdas"
          valor={paso().textoCeldas}
          activa={paso().linea === "calcula"}
        />
        <Dato nombre="Tiempo a 10⁹ celdas por segundo" valor={paso().tiempo} />
      </div>
      <p class={NOTA}>
        Ejecutado en tu navegador: cada punto es una tabla llena de verdad, con
        objetos de pesos variados. El eje vertical multiplica por 10 en cada
        marca.
      </p>
      <CampoDatos
        etiqueta="n, hasta 40, y W, hasta 1000"
        inicial="30, 1000"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Pocos objetos", texto: "5, 1000" },
          { nombre: "W pequeña", texto: "30, 10" },
        ]}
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
