/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  cifra,
  serieEquilibrio,
  trazarEquilibrio,
  trazarRegla,
} from "@lib/study/escenas/busqueda";
import type { Medida } from "./alg-grafica";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { usarMedida } from "./busqueda-comun";

export type Capitulo = "cruce" | "regla";

const CODIGO_CRUCE = [
  "costo_lineal(q) = q × n",
  "costo_ordenado(q) = ordenar + q × binaria",
];
const CODIGO_REGLA = ["ordenar + q × b < q × n", "q > ordenar / (n − b)"];

function Cruce() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarEquilibrio(300),
  );
  const paso = r.paso;
  const medida = (): Medida => {
    const p = paso();
    const s = serieEquilibrio(p.costos, p.marcas);
    return {
      forma: "linea",
      marcas: s.marcas,
      ejeX: "Búsquedas",
      ejeY: "Comparaciones",
      compacto: true,
      series: [
        { nombre: "Lineal", valores: s.lineal, tono: "base" },
        { nombre: "Ordenar y binaria", valores: s.ordenado, tono: "heroe" },
      ],
      hasta: p.q,
    };
  };
  usarMedida(
    () => lienzo,
    medida,
    () => `${paso().costos.n}/${paso().marcas}`,
  );
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 4,
      max: 1000000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarEquilibrio(l.valores[0]!));
  };
  const lineas = () =>
    CODIGO_CRUCE.map((texto) => ({ texto, activa: !r.espera() }));
  const gana = () =>
    ({ lineal: "Lineal", ordenar: "Ordenar", empate: "Empatan" })[paso().gana];
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Búsquedas" valor={String(paso().q)} activa />
        <Dato nombre="Lineal" valor={cifra(paso().lineal)} />
        <Dato nombre="Ordenar y binaria" valor={cifra(paso().ordenado)} />
        <Dato nombre="Gana" valor={gana()} />
      </div>
      <div
        ref={lienzo}
        role="img"
        aria-label={`Comparaciones acumuladas con ${paso().q} búsquedas: lineal ${cifra(paso().lineal)}, ordenar y binaria ${cifra(paso().ordenado)}.`}
        class="h-[clamp(14rem,34dvh,22rem)] w-full"
      />
      <p class="m-0 type-caption text-muted-foreground">
        Cada costo se midió ejecutando merge sort y las dos búsquedas sobre su
        peor entrada de {cifra(paso().costos.n)} valores.
      </p>
      <CampoDatos
        etiqueta="Tu n"
        inicial="300"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "16", texto: "16" },
          { nombre: "1024", texto: "1024" },
          { nombre: "Un millón", texto: "1000000" },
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

const TAMANOS = [100, 1000, 10000, 100000, 1000000];

function Regla() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarRegla(TAMANOS),
  );
  const paso = r.paso;
  const medida = (): Medida => ({
    forma: "linea",
    marcas: paso().filas.map((f) => cifra(f.n)),
    ejeX: "n",
    ejeY: "Búsquedas",
    series: [
      {
        nombre: "Equilibrio medido",
        valores: paso().filas.map((f) => f.eq),
        tono: "heroe",
      },
      {
        nombre: "log₂ n",
        valores: paso().filas.map((f) => Number(f.log2.toFixed(1))),
        tono: "referencia",
      },
    ],
    hasta: paso().k + 1,
  });
  usarMedida(
    () => lienzo,
    medida,
    () =>
      paso()
        .filas.map((f) => f.n)
        .join(),
  );
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 4,
      max: 1000000,
      largoMin: 2,
      largoMax: 6,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarRegla([...l.valores].sort((a, b) => a - b)));
  };
  const lineas = () =>
    CODIGO_REGLA.map((texto) => ({ texto, activa: !r.espera() }));
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={cifra(paso().n)} />
        <Dato nombre="Ordenar" valor={cifra(paso().costos.ordenar)} />
        <Dato nombre="Equilibrio" valor={String(paso().eq)} activa />
        <Dato
          nombre="log₂ n"
          valor={paso().log2.toFixed(1).replace(".", ",")}
        />
      </div>
      <div
        ref={lienzo}
        role="img"
        aria-label={`Con n igual a ${cifra(paso().n)}, ordenar compensa desde ${paso().eq} búsquedas.`}
        class="h-[clamp(14rem,34dvh,22rem)] w-full"
      />
      <CampoDatos
        etiqueta="Tus tamaños"
        inicial={TAMANOS.join(", ")}
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[{ nombre: "Pequeños", texto: "8, 16, 32, 64, 128, 256" }]}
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

export default function EscenaEquilibrio(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "cruce"} fallback={<Regla />}>
      <Cruce />
    </Show>
  );
}
