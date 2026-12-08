/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  curvasPropias,
  entradasPropias,
  trazarAlgoritmos,
  trazarCondicion,
  trazarCurvas,
  trazarDondeCeros,
  trazarEntradas,
  trazarMedidaDistintos,
  type PasoCuenta,
} from "@lib/study/escenas/costo-total";
import { Lateral } from "./comun";
import { Elegir, LienzoMedida } from "./costo-comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

export type Capitulo =
  | "ceros"
  | "curvas"
  | "representacion"
  | "condicion"
  | "entradas"
  | "algoritmos";

const DISTINTOS = [
  "función distintos(a):",
  "    vistos ← conjunto vacío",
  "    para cada x en a:",
  "        si no vistos.contiene(x):",
  "            vistos.agregar(x)",
  "    devolver tamaño de vistos",
];

const REPETIDOS = [
  "función tiene_repetidos(a):",
  "    para i desde 0 hasta longitud(a) − 1:",
  "        para j desde i + 1 hasta longitud(a) − 1:",
  "            si a[i] = a[j]:",
  "                devolver verdadero",
  "    devolver falso",
];

const CODIGO: Record<Capitulo, readonly string[]> = {
  ceros: [
    "función quitar_ceros(a):",
    "    mientras a contiene 0:",
    "        borrar de a la primera aparición de 0",
  ],
  curvas: [
    "trabajo                     # 1",
    "",
    "j ← 1                       # log n",
    "mientras j < n:",
    "    trabajo",
    "    j ← j × 2",
    "",
    "para i desde 0 hasta n − 1: # n",
    "    trabajo",
    "",
    "para i desde 0 hasta n − 1: # n log n",
    "    el bucle que duplica",
    "",
    "para i desde 0 hasta n − 1: # n²",
    "    para j desde 0 hasta n − 1:",
    "        trabajo",
  ],
  representacion: DISTINTOS,
  condicion: DISTINTOS,
  entradas: REPETIDOS,
  algoritmos: [
    ...REPETIDOS,
    "",
    "función tiene_repetidos_2(a):",
    "    ordenar(a)",
    "    para i desde 1 hasta longitud(a) − 1:",
    "        si a[i] = a[i − 1]:",
    "            devolver verdadero",
    "    devolver falso",
  ],
};

const ACTIVA: Partial<Record<Capitulo, string>> = {
  ceros: "borrar de a",
  representacion: "contiene",
  condicion: "contiene",
  entradas: "si a[i]",
  algoritmos: "ordenar",
};

const INICIO: Record<Capitulo, () => PasoCuenta[]> = {
  ceros: trazarDondeCeros,
  curvas: trazarCurvas,
  representacion: trazarMedidaDistintos,
  condicion: trazarCondicion,
  entradas: trazarEntradas,
  algoritmos: trazarAlgoritmos,
};

type Escala = "potencias" | "normal";

export default function EscenaCuentaDeCosto(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const capitulo = props.capitulo;
  const [error, setError] = createSignal("");
  const [escala, setEscala] = createSignal<Escala>("potencias");
  const r = usarPasos(() => raiz, INICIO[capitulo]);
  usarAncho(() => raiz);
  const paso = r.paso;
  const medida = () => {
    const m = paso().lamina;
    return capitulo === "curvas" && escala() === "normal"
      ? { ...m, log: false }
      : m;
  };
  const etiqueta = () =>
    `Gráfica de ${paso().lamina.ejeY} según ${paso().lamina.ejeX}. ${paso()
      .datos.map((d) => `${d.nombre}: ${d.valor}`)
      .join(". ")}.`;

  const enviarCurva = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: 1000000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(curvasPropias(l.valores[0]!));
  };
  const enviarEntradas = (texto: string) => {
    const l = leerNumeros(texto, { min: 2, max: 8, largoMin: 2, largoMax: 2 });
    if (!l.ok) return setError(l.error);
    if (l.valores[0]! > 6)
      return setError("n llega hasta 6: son todos los arrays.");
    setError("");
    r.cargar(entradasPropias(l.valores[0]!, l.valores[1]!));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        class={
          capitulo === "curvas"
            ? "grid grid-cols-2 gap-2 lg:grid-cols-4 [&>:nth-child(3)]:col-span-2"
            : "flex flex-wrap items-stretch gap-2"
        }
      >
        <For each={paso().datos}>
          {(d) => <Dato nombre={d.nombre} valor={d.valor} activa={d.activa} />}
        </For>
      </div>

      <LienzoMedida
        medida={medida}
        clave={() => `${paso().clave}/${escala()}`}
        etiqueta={etiqueta}
      />

      <Show when={capitulo === "curvas"}>
        <Elegir
          etiqueta="Escala del eje vertical"
          opciones={[
            { id: "potencias", nombre: "Cada raya vale 10 veces más" },
            { id: "normal", nombre: "Escala normal" },
          ]}
          actual={escala}
          alElegir={setEscala}
        />
        <CampoDatos
          etiqueta="Tu n, hasta 1 000 000"
          inicial="5000"
          accion="Contar"
          error={error}
          alEnviar={enviarCurva}
          modo="numeric"
        />
      </Show>
      <Show when={capitulo === "entradas"}>
        <CampoDatos
          etiqueta="n, y cuántos valores distintos puede tomar cada posición"
          inicial="4, 8"
          accion="Ejecutar todos"
          error={error}
          alEnviar={enviarEntradas}
          ejemplos={[
            { nombre: "5, 8", texto: "5, 8" },
            { nombre: "6, 3", texto: "6, 3" },
          ]}
        />
      </Show>

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO[capitulo].map((texto) => ({
            texto,
            activa:
              !r.espera() &&
              ACTIVA[capitulo] !== undefined &&
              texto.includes(ACTIVA[capitulo]),
          }))
        }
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
