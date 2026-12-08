/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  carreraPropia,
  cifra,
  trazarCarrera,
} from "@lib/study/escenas/costo-total";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

const CODIGO = [
  "función quitar_ceros(a):",
  "    mientras a contiene 0:",
  "        borrar de a la primera aparición de 0",
  "",
  "función compactar(a):",
  "    escribir_en ← 0",
  "    para cada v en a:",
  "        si v ≠ 0:",
  "            a[escribir_en] ← v",
  "            escribir_en ← escribir_en + 1",
  "    recortar a a longitud escribir_en",
];

const ALTO_BARRA = 56;
const ALTO = 210;

export default function EscenaCarreraCeros() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(() => raiz, trazarCarrera);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const barra = (v: number) =>
    Math.max(2, (lienzo() * v) / Math.max(paso().borrar, paso().compactar));
  const veces = () =>
    Math.round(paso().borrar / Math.max(1, paso().compactar)).toString();

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: 20000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(carreraPropia(l.valores[0]!));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Valores en el array" valor={cifra(paso().n)} />
        <Dato
          nombre="quitar_ceros cuesta"
          valor={`${veces()} veces más`}
          activa
        />
      </div>

      <svg
        role="img"
        aria-label={`Con ${paso().n} valores, quitar_ceros hace ${paso().borrar} movimientos y compactar ${paso().compactar} escrituras.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={20} class="fill-current font-mono text-[15px]">
          quitar_ceros: tres líneas
        </text>
        <text
          x={lienzo()}
          y={20}
          text-anchor="end"
          class="fill-current font-mono text-[15px] font-semibold"
        >
          {cifra(paso().borrar)}
        </text>
        <rect
          x={0}
          y={32}
          width={barra(paso().borrar)}
          height={ALTO_BARRA}
          rx="10"
          class="fill-gold transition-all duration-500"
        />
        <text x={0} y={128} class="fill-current font-mono text-[15px]">
          compactar: siete líneas
        </text>
        <text
          x={lienzo()}
          y={128}
          text-anchor="end"
          class="fill-current font-mono text-[15px] font-semibold"
        >
          {cifra(paso().compactar)}
        </text>
        <rect
          x={0}
          y={140}
          width={barra(paso().compactar)}
          height={ALTO_BARRA}
          rx="10"
          class="fill-foreground/40 transition-all duration-500"
        />
      </svg>

      <CampoDatos
        etiqueta="Valores en el array, la mitad ceros al principio"
        inicial="10000"
        accion="Ejecutar los dos"
        error={error}
        alEnviar={enviar}
        modo="numeric"
        ejemplos={[
          { nombre: "500", texto: "500" },
          { nombre: "20 000", texto: "20000" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((texto) => ({
            texto,
            activa: texto.includes("borrar de a") && !r.espera(),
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
