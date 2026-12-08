/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarAzar,
  trazarCirculo,
  trazarLocalidad,
  trazarTraza,
  type PasoCarga,
} from "@lib/study/escenas/en-linea";
import { LienzoMedida } from "./costo-comun";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida } from "./alg-grafica";

export type Capitulo = "circulo" | "localidad" | "traza" | "azar";

const CODIGO: Record<Capitulo, string[]> = {
  circulo: [
    "para n cerca de k:",
    "    peticiones ← 1, 2, …, n, 1, 2, …",
    "    contar fallos de LRU y de Bélády",
  ],
  localidad: [
    "repetir 6000 veces:",
    "    casi siempre: pedir una página usada hace poco",
    "    a veces: pedir una página nueva",
    "contar fallos con cada k",
  ],
  traza: [
    "fijas ← las k − 1 más pedidas la semana pasada",
    "al desalojar:",
    "    sacar una que no esté en fijas",
    "medir la semana pasada y el lunes",
  ],
  azar: [
    "al pedir x:",
    "    marcar x",
    "    si falla y todas están marcadas:",
    "        desmarcar todas",
    "    si falla: sacar al azar una sin marca",
  ],
};

const NOTAS: Record<Capitulo, string> = {
  circulo: "Fallos contados en este navegador, 100 vueltas por cada tamaño.",
  localidad: "Fallos contados en este navegador sobre 6000 peticiones.",
  traza:
    "Fallos contados en este navegador sobre 4000 peticiones por semana, con una caché de 8.",
  azar: "Fallos contados en este navegador. Monedas: media de 10 semillas.",
};

const ETIQUETAS: Record<Capitulo, string> = {
  circulo:
    "Fallos por cada 100 de LRU y Bélády según las páginas del círculo, medidos. Las cifras están arriba.",
  localidad:
    "Fallos por cada 100 de LRU, FIFO y Bélády según k, medidos. Las cifras están arriba.",
  traza:
    "Fallos por cada 100 de la política ajustada, LRU y Bélády, la semana pasada y el lunes, medidos. Las cifras están arriba.",
  azar: "Veces los fallos de Bélády de LRU y de la política con monedas según k, medidas. Las cifras están arriba.",
};

const CAMPO: Record<
  Capitulo,
  { etiqueta: string; inicial: string; max: number; min: number }
> = {
  circulo: { etiqueta: "Caben k, de 2 a 32", inicial: "8", min: 2, max: 32 },
  localidad: { etiqueta: "Semilla", inicial: "7", min: 0, max: 9999 },
  traza: { etiqueta: "Semilla", inicial: "7", min: 0, max: 9999 },
  azar: { etiqueta: "Semilla", inicial: "7", min: 0, max: 9999 },
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  circulo: [
    { nombre: "k = 3", texto: "3" },
    { nombre: "k = 16", texto: "16" },
  ],
  localidad: [{ nombre: "Semilla 42", texto: "42" }],
  traza: [{ nombre: "Semilla 42", texto: "42" }],
  azar: [{ nombre: "Semilla 42", texto: "42" }],
};

function trazar(c: Capitulo, dato: number): PasoCarga[] {
  if (c === "circulo") return trazarCirculo(dato);
  if (c === "localidad") return trazarLocalidad(dato);
  if (c === "traza") return trazarTraza(dato);
  return trazarAzar(dato);
}

export default function EscenaCargas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [dato, setDato] = createSignal(Number(CAMPO[c].inicial));
  const r = usarPasos(
    () => raiz,
    () => trazar(c, dato()),
  );
  const paso = r.paso;

  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: p.forma,
      marcas: p.marcas,
      ejeX: p.ejeX,
      ejeY: p.ejeY,
      hasta: p.hasta,
      series: p.series,
    };
  });

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: CAMPO[c].min,
      max: CAMPO[c].max,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setDato(l.valores[0]!);
    r.cargar(trazar(c, l.valores[0]!));
  };
  const lineas = () =>
    CODIGO[c].map((texto) => ({ texto, activa: !r.espera() }));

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

      <LienzoMedida
        medida={medida}
        clave={() => String(dato())}
        etiqueta={() => ETIQUETAS[c]}
      />

      <p class="m-0 type-caption text-muted-foreground">{NOTAS[c]}</p>

      <CampoDatos
        etiqueta={CAMPO[c].etiqueta}
        inicial={CAMPO[c].inicial}
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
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
