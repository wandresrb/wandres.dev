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
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import type { PasoReparto } from "@lib/study/escenas/quicksort";
import {
  ENTRADAS_CONSTANTE,
  pasosConstante,
  pasosConsultas,
  pasosLineal,
  type EntradaConstante,
} from "@lib/study/escenas/seleccion";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "lineal" | "consultas" | "constante";

const CODIGO: Record<Capitulo, { lineas: string[]; activas: number[] }> = {
  lineal: {
    lineas: [
      "para cada n de 1000 a 64 000:",
      "    a ← n valores barajados",
      "    contar en seleccionar(a, ⌈n / 2⌉)",
      "    contar en ordenar(a)",
    ],
    activas: [2, 3],
  },
  consultas: {
    lineas: [
      "función total_seleccionar(a, rangos):",
      "    para cada k en rangos:",
      "        seleccionar(a, k)    # O(n) cada una",
      "",
      "función total_ordenar(a, rangos):",
      "    ordenar(a)    # una vez",
      "    para cada k en rangos:",
      "        leer a[k − 1]    # O(1)",
    ],
    activas: [2, 5],
  },
  constante: {
    lineas: [
      "función hibrido(a, k):",
      "    vueltas ← 0",
      "    mientras no se haya encontrado:",
      "        si vueltas > 2 × log₂ n:",
      "            devolver seleccionar_seguro(rango, k)",
      "        partir y seguir por un lado",
      "        vueltas ← vueltas + 1",
    ],
    activas: [3, 4],
  },
};

const LEER_N = (texto: string) =>
  leerNumeros(texto, { min: 1000, max: 100000, largoMin: 1, largoMax: 1 });

export default function EscenaCuantas(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [entrada, setEntrada] = createSignal<EntradaConstante>("azar");
  const [semilla, setSemilla] = createSignal(1);
  const [n, setN] = createSignal(100000);
  const [error, setError] = createSignal("");

  const pasosDe = (): PasoReparto[] => {
    if (c === "lineal") return pasosLineal(semilla());
    if (c === "consultas") return pasosConsultas(n());
    return pasosConstante(entrada());
  };
  const r = usarPasos<PasoReparto>(() => raiz, pasosDe);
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
    () => ({
      g: grafica(),
      m: medida(),
      clave: `${entrada()}:${semilla()}:${n()}`,
    }),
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

  const elegir = (id: EntradaConstante) => {
    setEntrada(id);
    flush();
    r.cargar(pasosDe());
  };
  const otrosDados = () => {
    setSemilla(semilla() + 1);
    flush();
    r.cargar(pasosDe());
  };
  const enviar = (texto: string) => {
    const l = LEER_N(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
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
      <Show when={c === "constante"}>
        <div role="group" aria-label="Qué entrada" class="flex flex-wrap gap-2">
          <For each={ENTRADAS_CONSTANTE}>
            {(o) => (
              <button
                type="button"
                aria-pressed={entrada() === o.id ? "true" : "false"}
                class={entrada() === o.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(o.id)}
              >
                {o.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>
      <Show when={c === "lineal"}>
        <div class="flex flex-wrap gap-2">
          <button type="button" class={BOTON} onClick={otrosDados}>
            Otros dados
          </button>
        </div>
      </Show>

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

      <Show when={c === "consultas"}>
        <CampoDatos
          etiqueta="Tu n, de 1000 a 100 000"
          inicial="100000"
          accion="Medir"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "Mil", texto: "1000" },
            { nombre: "Veinte mil", texto: "20000" },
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
