/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import {
  leerAncho,
  leerLargo,
  leerReceta,
  medido,
  type PasoMedido,
} from "@lib/study/escenas/streaming";
import { BOTON, Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo =
  "ancho" | "filas" | "receta" | "raros" | "precision" | "pocos" | "memoria";

const CODIGO: Record<Capitulo, { lineas: string[]; activas: number[] }> = {
  ancho: {
    lineas: [
      "para cada w:",
      "    t ← una fila de w contadores",
      "    pasar el flujo por t",
      "    para cada valor distinto x:",
      "        exceso ← consulta(x) − real(x)",
      "    apuntar el promedio de exceso",
    ],
    activas: [4, 5],
  },
  filas: {
    lineas: [
      "límite ← e × N / w",
      "para cada d:",
      "    t ← d filas de w contadores",
      "    contar los x con",
      "        consulta(x) − real(x) > límite",
    ],
    activas: [3, 4],
  },
  receta: {
    lineas: [
      "w ← ⌈e / ε⌉",
      "d ← ⌈ln(1 / δ)⌉",
      "para cada N:",
      "    pasar N valores por la misma tabla",
      "    apuntar el peor exceso",
    ],
    activas: [3, 4],
  },
  raros: {
    lineas: [
      "para cada valor distinto x:",
      "    exceso ← consulta(x) − real(x)",
      "    error ← exceso / real(x)",
      "agrupar por real(x)",
    ],
    activas: [2, 3],
  },
  precision: {
    lineas: [
      "para cada m:",
      "    repetir con otro hash:",
      "        contar n distintos",
      "        error ← (estimación − n) / n",
      "    apuntar el error típico",
    ],
    activas: [3, 4],
  },
  pocos: {
    lineas: [
      "función estimar_corregida():",
      "    e ← α × m² / suma de 2^−M[j]",
      "    vacíos ← registros en 0",
      "    si e ≤ 2,5 × m y vacíos > 0:",
      "        devolver m × ln(m / vacíos)",
      "    devolver e",
    ],
    activas: [3, 4],
  },
  memoria: {
    lineas: [
      "para cada x del flujo:",
      "    exacto: anotar x y su cuenta",
      "    count_min.sumar(x, 1)",
      "    hyperloglog.sumar(x)",
      "comparar memoria y respuestas",
    ],
    activas: [4],
  },
};

const MEDIR_W = 64;
const RECETA = { epsilon: 0.001, delta: 0.01 };
const LARGO = 100000;

export default function EscenaErrorMedido(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [semilla, setSemilla] = createSignal(1);
  const [w, setW] = createSignal(MEDIR_W);
  const [receta, setReceta] = createSignal(RECETA);
  const [largo, setLargo] = createSignal(LARGO);
  const [error, setError] = createSignal("");

  const pasosDe = (): PasoMedido[] => {
    const s = semilla();
    if (c === "ancho") return medido.ancho(s);
    if (c === "filas") return medido.filas(w(), s);
    if (c === "receta")
      return medido.receta(receta().epsilon, receta().delta, s);
    if (c === "raros") return medido.raros(s);
    if (c === "precision") return medido.precision(s);
    if (c === "pocos") return medido.pocos(s);
    return medido.memoria(largo(), s);
  };
  const r = usarPasos<PasoMedido>(() => raiz, pasosDe);
  const paso = r.paso;
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();

  const hasta = createMemo(() => {
    const h = paso().hasta;
    return h !== undefined && r.espera() ? h - 1 : h;
  });
  const medida = createMemo<Medida>(() => {
    const p = paso();
    const h = hasta();
    return {
      forma: p.forma,
      marcas: p.marcas,
      ejeX: p.ejeX,
      ejeY: p.ejeY,
      series: p.series,
      compacto: p.log === true,
      ...(p.log ? { log: true } : {}),
      ...(h === undefined ? {} : { hasta: h }),
    };
  });

  let pintada = "";
  createEffect(
    () => {
      const m = medida();
      const clave = `${semilla()}:${w()}:${receta().epsilon}:${receta().delta}:${largo()}:${m.series.length}`;
      return { g: grafica(), m, clave };
    },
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

  const otroFlujo = () => {
    setSemilla(semilla() + 1);
    flush();
    r.cargar(pasosDe());
  };
  const enviarAncho = (texto: string) => {
    const l = leerAncho(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setW(l.valores[0]!);
    flush();
    r.cargar(pasosDe());
  };
  const enviarReceta = (texto: string) => {
    const l = leerReceta(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setReceta({ epsilon: l.epsilon, delta: l.delta });
    flush();
    r.cargar(pasosDe());
  };
  const enviarLargo = (texto: string) => {
    const l = leerLargo(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setLargo(l.valores[0]!);
    flush();
    r.cargar(pasosDe());
  };

  const lineas = () =>
    CODIGO[c].lineas.map((texto, k) => ({
      texto,
      activa: !r.espera() && CODIGO[c].activas.includes(k),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        ref={lienzo}
        role="img"
        aria-label={`${paso().ejeY} según ${paso().ejeX}: ${paso()
          .series.map((s) => s.nombre)
          .join(", ")}. Los números están debajo.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={r.espera() && d().oculto ? "?" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <Show when={c !== "pocos"}>
        <div class="flex flex-wrap gap-2">
          <button type="button" class={BOTON} onClick={otroFlujo}>
            {c === "precision" ? "Otros hashes" : "Otro flujo"}
          </button>
        </div>
      </Show>

      <Show when={c === "filas"}>
        <CampoDatos
          etiqueta="Tu w, de 8 a 4096 celdas"
          inicial={String(MEDIR_W)}
          accion="Medir"
          error={error}
          alEnviar={enviarAncho}
          ejemplos={[
            { nombre: "Estrecha", texto: "16" },
            { nombre: "Ancha", texto: "512" },
          ]}
        />
      </Show>
      <Show when={c === "receta"}>
        <CampoDatos
          etiqueta="Tus ε; δ"
          inicial="0,001; 0,01"
          accion="Calcular"
          error={error}
          alEnviar={enviarReceta}
          ejemplos={[
            { nombre: "Menos memoria", texto: "0,01; 0,05" },
            { nombre: "Más segura", texto: "0,001; 0,0001" },
          ]}
        />
      </Show>
      <Show when={c === "memoria"}>
        <CampoDatos
          etiqueta="Tu N, de 1000 a 1 000 000"
          inicial={String(LARGO)}
          accion="Medir"
          error={error}
          alEnviar={enviarLargo}
          ejemplos={[
            { nombre: "Pocos datos", texto: "5000" },
            { nombre: "Un millón", texto: "1000000" },
          ]}
        />
      </Show>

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
