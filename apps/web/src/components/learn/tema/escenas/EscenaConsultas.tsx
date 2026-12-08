/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { cifra, trazarConsultas } from "@lib/study/escenas/busqueda";
import type { Medida } from "./alg-grafica";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { usarMedida } from "./busqueda-comun";

const CODIGO = ["costo = vueltas × costo de predicado", "      = log₂ R × n"];

const EXPONENTES = "⁰¹²³⁴⁵⁶⁷⁸⁹";

const corta = (R: number) => {
  const e = Math.log10(R);
  return Number.isInteger(e) && e >= 2
    ? `10${[...String(e)].map((d) => EXPONENTES[Number(d)]).join("")}`
    : cifra(R);
};

export default function EscenaConsultas() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarConsultas(4, 1000000000),
  );
  const paso = r.paso;
  const medida = (): Medida => ({
    forma: "linea",
    marcas: paso().filas.map((f) => corta(f.R)),
    ejeX: "Candidatos R",
    ejeY: "Consultas",
    log: true,
    compacto: true,
    series: [
      {
        nombre: "Búsqueda binaria",
        valores: paso().filas.map((f) => f.consultas),
        tono: "heroe",
      },
      {
        nombre: "Una por una",
        valores: paso().filas.map((f) => f.unaPorUna),
        tono: "base",
      },
    ],
    hasta: paso().k + 1,
  });
  usarMedida(
    () => lienzo,
    medida,
    () =>
      paso()
        .filas.map((f) => f.R)
        .join(),
  );
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 2000000000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    const [n, R] = l.valores as [number, number];
    if (R < 2) return setError("Hacen falta al menos 2 candidatos.");
    setError("");
    r.cargar(trazarConsultas(n, R));
  };
  const lineas = () => CODIGO.map((texto) => ({ texto, activa: !r.espera() }));
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="R, candidatos" valor={corta(paso().R)} />
        <Dato nombre="Consultas" valor={String(paso().consultas)} activa />
        <Dato nombre="n, pilas" valor={cifra(paso().n)} />
        <Dato nombre="Operaciones" valor={cifra(paso().total)} />
      </div>
      <div
        ref={lienzo}
        role="img"
        aria-label={`Con ${cifra(paso().R)} candidatos hacen falta ${paso().consultas} consultas.`}
        class="h-[clamp(14rem,34dvh,22rem)] w-full"
      />
      <p class="m-0 type-caption text-muted-foreground">
        Eje vertical en escala logarítmica. La línea de una por una llega hasta
        donde el bucle se ejecutó de verdad.
      </p>
      <CampoDatos
        etiqueta="n pilas y R candidatos"
        inicial="4, 1000000000"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Mil pilas", texto: "1000, 1000000000" },
          { nombre: "Mil commits", texto: "1, 1000" },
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
