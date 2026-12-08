/** @jsxImportSource @solidjs/web */
import { For, createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  CLAVES_ATAQUE,
  CLAVES_PERFECTA,
  P,
  P_PERFECTA,
  leerClaves,
  trazarLargo,
  trazarReparto,
  trazarSuma,
  trazarTres,
  type PasoMedida,
} from "@lib/study/escenas/hashing-universal";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "largo" | "reparto" | "suma" | "tres";

const CODIGO: Record<Capitulo, string[]> = {
  largo: [
    "función largo_esperado(x):",
    "    E[largo] = suma sobre y ≠ x de Prob[h(x) = h(y)]",
    "    cada Prob ≤ 1 / m, así que E[largo] ≤ (n − 1) / m",
    "    con m ≥ n: E[largo] < 1",
  ],
  reparto: [
    "para cada función h de la familia:",
    "    repartir tus claves con h",
    "    anotar la cadena más larga",
  ],
  suma: [
    "para cada función del primer nivel:",
    "    repartir las claves en n posiciones",
    "    anotar la suma de nᵢ²",
    "aceptar si la suma es ≤ 4n",
  ],
  tres: [
    "fija: h(x) = x mod 8",
    "sorteada: (a, b) al azar al crear la tabla",
    "dos niveles: sin colisiones, con claves fijas",
  ],
};

const ETIQUETA: Record<Capitulo, string> = {
  largo:
    "Largo medio de la lista de cada clave y su cota, en barras. Los números están en los datos de abajo.",
  reparto:
    "Cuántas funciones dan cada cadena más larga, en barras. Los números están en los datos de abajo.",
  suma: "Cuántas funciones dan cada suma de cuadrados, en barras. Los números están en los datos de abajo.",
  tres: "Comparaciones de la peor búsqueda en las tres tablas, en barras. Los números están en los datos de abajo.",
};

const trazar = (c: Capitulo, claves: readonly number[]) =>
  c === "largo"
    ? trazarLargo(claves)
    : c === "reparto"
      ? trazarReparto(claves)
      : c === "suma"
        ? trazarSuma(claves, P_PERFECTA)
        : trazarTres(claves);

export default function EscenaChoques(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const c = props.capitulo;
  const delPrimer = c === "suma";
  const inicial = delPrimer ? CLAVES_PERFECTA : CLAVES_ATAQUE;
  const r = usarPasos<PasoMedida>(
    () => raiz,
    () => trazar(c, inicial),
  );
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const [error, setError] = createSignal("");
  const paso = r.paso;

  const medida = createMemo<Medida>(() => ({
    forma: paso().forma,
    marcas: paso().marcas,
    ejeX: paso().ejeX,
    ejeY: paso().ejeY,
    series: paso().series,
    compacto: true,
    ...(paso().hasta === undefined ? {} : { hasta: paso().hasta! }),
  }));
  let pintada = "";
  createEffect(
    () => ({ g: grafica(), m: medida(), clave: paso().clave }),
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

  const enviar = (t: string) => {
    const l = delPrimer
      ? leerClaves(t, P_PERFECTA - 1, 8, 3)
      : leerClaves(t, P - 1, 12);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(c, l.valores));
  };

  const lineas = () =>
    CODIGO[c].map((texto, k) => ({
      texto,
      activa: !r.espera() && paso().lineas.includes(k),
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
        aria-label={ETIQUETA[c]}
        class="h-[clamp(15rem,36dvh,24rem)] w-full"
      />

      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={d().oculto && r.espera() ? "·" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <CampoDatos
        etiqueta={delPrimer ? "Tus claves, de 0 a 46" : "Tus claves, de 0 a 96"}
        inicial={inicial.join(", ")}
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={
          delPrimer
            ? [
                { nombre: "Múltiplos de 8", texto: "0, 8, 16, 24, 32, 40" },
                {
                  nombre: "Consecutivas",
                  texto: "10, 11, 12, 13, 14, 15, 16, 17",
                },
              ]
            : [
                { nombre: "Resto 1", texto: CLAVES_ATAQUE.join(", ") },
                {
                  nombre: "Consecutivas",
                  texto: "10, 11, 12, 13, 14, 15, 16, 17",
                },
              ]
        }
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
