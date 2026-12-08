/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  MARCAS_COTA,
  afirmar,
  escribir,
  frontera,
  medirCaso,
  trazarCotas,
  type Afirmacion,
  type Caso,
  type Funcion,
  type TipoCota,
} from "@lib/study/escenas/costo-total";
import { DISCRETO, Lateral } from "./comun";
import { Elegir, LienzoMedida } from "./costo-comun";
import { Dato, Relato, usarPasos } from "./alg-pasos";

const CODIGO = [
  "función tiene_repetidos(a):",
  "    para i desde 0 hasta longitud(a) − 1:",
  "        para j desde i + 1 hasta longitud(a) − 1:",
  "            si a[i] = a[j]:",
  "                devolver verdadero",
  "    devolver falso",
  "",
  "# O(g): crece como mucho como g",
  "# Ω(g): crece al menos como g",
  "# Θ(g): las dos a la vez",
];

const CASOS: { id: Caso; nombre: string }[] = [
  { id: "peor", nombre: "Peor caso" },
  { id: "mejor", nombre: "Mejor caso" },
];
const TIPOS: { id: TipoCota; nombre: string }[] = [
  { id: "O", nombre: "O" },
  { id: "Ω", nombre: "Ω" },
  { id: "Θ", nombre: "Θ" },
];
const FUNCIONES: { id: Funcion; nombre: string }[] = [
  { id: "1", nombre: "1" },
  { id: "n", nombre: "n" },
  { id: "n²", nombre: "n²" },
  { id: "n³", nombre: "n³" },
];

export default function EscenaFronteras() {
  let raiz: HTMLDivElement | undefined;
  const [ajuste, setAjuste] = createSignal(1);
  const r = usarPasos(() => raiz, trazarCotas);
  const paso = r.paso;
  const elegir = (cambio: Partial<Afirmacion>) => {
    const { caso, tipo, g } = paso();
    setAjuste(1);
    r.cargar([afirmar({ caso, tipo, g, ...cambio })]);
  };
  const medida = createMemo(() => {
    const p = paso();
    const oculta = Boolean(r.espera());
    const lineas =
      p.tipo === "Θ"
        ? (["arriba", "abajo"] as const)
        : p.tipo === "O"
          ? (["arriba"] as const)
          : (["abajo"] as const);
    return {
      forma: "linea" as const,
      marcas: MARCAS_COTA,
      ejeX: "n",
      ejeY: "comparaciones",
      log: true,
      compacto: true,
      series: [
        {
          nombre: p.caso === "peor" ? "Peor" : "Mejor",
          valores: medirCaso(p.caso),
          tono: "heroe" as const,
        },
        ...lineas.map((lado) => ({
          nombre: lado === "arriba" ? "Frontera alta" : "Frontera baja",
          valores: oculta
            ? MARCAS_COTA.map(() => null)
            : frontera(p, lado, ajuste()),
          tono: "referencia" as const,
        })),
      ],
    };
  });
  const clave = () => `${paso().tipo}`;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Caso" valor={paso().caso === "peor" ? "Peor" : "Mejor"} />
        <Dato nombre="Afirmación" valor={escribir(paso())} activa />
        <Dato
          nombre="Veredicto"
          valor={r.espera() ? "·" : paso().cierta ? "Cierta" : "Falsa"}
        />
      </div>

      <LienzoMedida
        medida={medida}
        clave={clave}
        etiqueta={() =>
          `Comparaciones de ${paso().caso === "peor" ? "peor" : "mejor"} caso según n, y la frontera de ${escribir(paso())}.`
        }
      />

      <div class="flex flex-wrap items-center gap-2">
        <span class="type-caption text-muted-foreground">
          La constante de la frontera
        </span>
        <button
          type="button"
          class={DISCRETO}
          onClick={() => setAjuste(ajuste() / 10)}
        >
          ÷ 10
        </button>
        <button
          type="button"
          class={DISCRETO}
          onClick={() => setAjuste(ajuste() * 10)}
        >
          × 10
        </button>
      </div>

      <div class="flex flex-col gap-2 border-t border-border pt-3">
        <span class="type-caption text-muted-foreground">
          Arma tu afirmación
        </span>
        <Elegir
          etiqueta="Caso"
          opciones={CASOS}
          actual={() => paso().caso}
          alElegir={(caso) => elegir({ caso })}
        />
        <div class="flex flex-wrap gap-4">
          <Elegir
            etiqueta="Tipo de frontera"
            opciones={TIPOS}
            actual={() => paso().tipo}
            alElegir={(tipo) => elegir({ tipo })}
          />
          <Elegir
            etiqueta="Función"
            opciones={FUNCIONES}
            actual={() => paso().g}
            alElegir={(g) => elegir({ g })}
          />
        </div>
      </div>

      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO.map((texto) => ({ texto }))}
      >
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={ajuste() !== 1}>
          <p class="m-0 type-caption text-muted-foreground">
            Constante multiplicada por {ajuste()}.
          </p>
        </Show>
      </Lateral>
    </div>
  );
}
