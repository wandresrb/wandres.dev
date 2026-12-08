/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  cifra,
  parteDeA,
  tramosPropios,
  trazarTramos,
} from "@lib/study/escenas/costo-total";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

const CODIGO = [
  "función informe(a):             # n valores",
  "    para cada x en a:           # tramo A",
  "        trabajo de costo 1",
  "    para i desde 0 hasta n − 1: # tramo B",
  "        para j desde 0 hasta n − 1:",
  "            trabajo de costo 1",
];

const LADO = 220;

export default function EscenaTramos() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(() => raiz, trazarTramos);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const nMenor = () => Math.min(...r.pasos().map((p) => p.n));
  const cuadro = () =>
    Math.min(LADO, lienzo() - 90, ((lienzo() - 8) * nMenor()) / (nMenor() + 1));
  const tira = () => Math.max(1, cuadro() / paso().n);
  const x0 = () => (lienzo() - cuadro() - tira() - 8) / 2;

  const parte = () => {
    const v = parteDeA(paso());
    return v >= 1
      ? `${Math.round(v)} %`
      : `${v.toFixed(2).replace(".", ",")} %`;
  };
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 100000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(tramosPropios(l.valores[0]!));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n" valor={cifra(paso().n)} />
        <Dato nombre="Tramo A" valor={cifra(paso().a)} />
        <Dato nombre="Tramo B" valor={cifra(paso().b)} />
        <Dato nombre="A en el total" valor={parte()} activa />
      </div>

      <svg
        role="img"
        aria-label={`Tramo A, ${paso().a} pasos, como una tira junto al tramo B, ${paso().b} pasos, como un cuadrado.`}
        viewBox={`0 0 ${lienzo()} ${LADO + 30}`}
        class="h-auto w-full text-foreground"
      >
        <text
          x={x0() + tira() / 2}
          y={18}
          text-anchor="middle"
          class="fill-current font-mono text-[15px] font-semibold"
        >
          A
        </text>
        <rect
          x={x0()}
          y={28}
          width={tira()}
          height={cuadro()}
          rx="2"
          class="fill-foreground/60 transition-all duration-500"
        />
        <rect
          x={x0() + tira() + 8}
          y={28}
          width={cuadro()}
          height={cuadro()}
          rx="8"
          stroke-width="1.5"
          class="fill-gold/25 stroke-gold transition-all duration-500"
        />
        <text
          x={x0() + tira() + 8 + cuadro() / 2}
          y={28 + cuadro() / 2}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-current font-mono text-[18px] font-semibold"
        >
          B: n × n
        </text>
      </svg>

      <CampoDatos
        etiqueta="n"
        inicial="1000"
        accion="Contar"
        error={error}
        alEnviar={enviar}
        modo="numeric"
        ejemplos={[
          { nombre: "1", texto: "1" },
          { nombre: "5", texto: "5" },
          { nombre: "100 000", texto: "100000" },
        ]}
      />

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
      </Lateral>
    </div>
  );
}
