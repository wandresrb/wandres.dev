/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { trazarRusa, type PasoRusa } from "@lib/study/escenas/invariante";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

const CODIGO: { texto: string; fases?: readonly PasoRusa["fase"][] }[] = [
  { texto: "función multiplicar(x, y):" },
  { texto: "    a ← x", fases: ["inicio"] },
  { texto: "    b ← y", fases: ["inicio"] },
  { texto: "    p ← 0", fases: ["inicio"] },
  { texto: "    mientras b > 0:", fases: ["llegada"] },
  { texto: "        si b es impar:", fases: ["llegada"] },
  { texto: "            p ← p + a", fases: ["suma"] },
  { texto: "        a ← 2 × a", fases: ["mitad"] },
  { texto: "        b ← ⌊b / 2⌋", fases: ["mitad"] },
  { texto: "    devolver p", fases: ["fin"] },
];

const ALTO = 300;

export default function EscenaRusa() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarRusa(6, 5, true),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const unidad = () => {
    const { x, y } = paso();
    const area = (lienzo() * ALTO * 0.85) / Math.max(1, x * y);
    return Math.min(Math.sqrt(area), (ALTO * 0.9) / y, lienzo() / x);
  };
  const anchoRect = () => Math.min(lienzo(), paso().a * unidad());
  const altoRect = () => (paso().a * paso().b * unidad() ** 2) / anchoRect();
  const altoP = () => (paso().p * unidad() ** 2) / lienzo();

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 60,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarRusa(l.valores[0]!, l.valores[1]!, true));
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="a" valor={String(paso().a)} />
        <Dato nombre="b" valor={String(paso().b)} activa={paso().impar} />
        <Dato
          nombre="p"
          valor={String(paso().p)}
          activa={paso().fase === "suma"}
        />
        <Dato
          nombre="p + a × b"
          valor={`${paso().p} + ${paso().a * paso().b} = ${paso().cuenta}`}
          activa
        />
      </div>

      <svg
        role="img"
        aria-label={`Un rectángulo de ${paso().a} por ${paso().b} y una barra p de ${paso().p}: en total ${paso().cuenta}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <rect
          x={0}
          y={ALTO - altoP() - altoRect()}
          width={anchoRect()}
          height={altoRect()}
          rx="6"
          stroke-width="1.5"
          class="fill-gold/25 stroke-gold transition-all duration-500"
        />
        <Show when={paso().b > 0}>
          <text
            x={anchoRect() / 2}
            y={ALTO - altoP() - altoRect() / 2}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[18px] font-semibold"
          >
            {paso().a} × {paso().b}
          </text>
        </Show>
        <rect
          x={0}
          y={ALTO - altoP()}
          width={lienzo()}
          height={altoP()}
          rx="6"
          class="fill-foreground/40 transition-all duration-500"
        />
        <Show when={altoP() > 26}>
          <text
            x={lienzo() / 2}
            y={ALTO - altoP() / 2}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[18px] font-semibold"
          >
            p = {paso().p}
          </text>
        </Show>
      </svg>

      <CampoDatos
        etiqueta="x, y"
        inicial="6, 5"
        accion="Multiplicar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "7, 12", texto: "7, 12" },
          { nombre: "9, 31", texto: "9, 31" },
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
