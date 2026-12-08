/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  leerMonedas,
  texto as textoValor,
  trazarEscaleraTabla,
  trazarMonedasTabla,
  trazarVentana,
  trazarVuelta,
  type PasoTabla,
} from "@lib/study/escenas/programacion-dinamica";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Selector } from "./rec-partes";

export type Capitulo = "escalera" | "monedas" | "ventana" | "vuelta";

type Linea = { texto: string; clave?: string };

const CODIGO_ESCALERA: Linea[] = [
  { texto: "función escalera(n):" },
  { texto: "    t ← array de n + 1 ceros", clave: "crea" },
  { texto: "    t[0] ← 1", clave: "base" },
  { texto: "    t[1] ← 1", clave: "base" },
  { texto: "    para i desde 2 hasta n:" },
  { texto: "        t[i] ← t[i − 1] + t[i − 2]", clave: "suma" },
  { texto: "    devolver t[n]", clave: "fin" },
];

const CODIGO_MONEDAS: Linea[] = [
  { texto: "función mínimo(cantidad, monedas):" },
  { texto: "    t[0] ← 0", clave: "base" },
  { texto: "    para a desde 1 hasta cantidad:" },
  { texto: "        mira t[a − m] para cada moneda m ≤ a", clave: "mira" },
  { texto: "        t[a] ← 1 + el menor de esos valores", clave: "elige" },
  { texto: "    devolver t[cantidad]", clave: "fin" },
];

const CODIGO_VENTANA: Linea[] = [
  { texto: "función mínimo(cantidad, monedas):" },
  { texto: "    M ← la moneda mayor" },
  { texto: "    t ← array de M celdas", clave: "base" },
  { texto: "    para a desde 1 hasta cantidad:" },
  {
    texto: "        t[a mod M] ← 1 + el menor t[(a − m) mod M]",
    clave: "ventana",
  },
  { texto: "    devolver t[cantidad mod M]", clave: "fin" },
];

const CODIGO_VUELTA: Linea[] = [
  { texto: "función monedas_usadas(t, a):" },
  { texto: "    mientras a > 0:", clave: "vuelve" },
  { texto: "        m ← una moneda con t[a − m] + 1 = t[a]", clave: "elige" },
  { texto: "        anotar m", clave: "elige" },
  { texto: "        a ← a − m", clave: "elige" },
  { texto: "    devolver lo anotado", clave: "fin" },
];

const CODIGOS: Record<Capitulo, Linea[]> = {
  escalera: CODIGO_ESCALERA,
  monedas: CODIGO_MONEDAS,
  ventana: CODIGO_VENTANA,
  vuelta: CODIGO_VUELTA,
};

const ARCOS = 92;
const ALTO_CELDA = 54;
const ALTO = ARCOS + ALTO_CELDA + 58;

export default function EscenaLlenado(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const escalera = props.capitulo === "escalera";
  const [conBase, setConBase] = createSignal(true);
  const [n, setN] = createSignal(6);
  const [pago, setPago] = createSignal({
    k: 11,
    monedas: [1, 3, 5] as readonly number[],
  });
  const [error, setError] = createSignal("");
  const trazar = (): PasoTabla[] => {
    if (escalera) return trazarEscaleraTabla(n(), conBase());
    const { k, monedas } = pago();
    if (props.capitulo === "ventana") return trazarVentana(k, monedas);
    if (props.capitulo === "vuelta") return trazarVuelta(k, monedas);
    return trazarMonedasTabla(k, monedas, conBase());
  };
  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const lienzo = () => ancho() - 40;
  const largo = () => paso().t.length;
  const celda = () => Math.min(68, lienzo() / largo());
  const x0 = () => (lienzo() - celda() * largo()) / 2;
  const centro = (k: number) => x0() + (k + 0.5) * celda();
  const cuerpo = () => ARCOS;
  const indices = createMemo(() =>
    Array.from({ length: largo() }, (_, k) => k),
  );
  const arco = (de: number, a: number) => {
    const y = cuerpo() - 2;
    const altura = Math.min(ARCOS * 1.7, 34 + (a - de) * 16);
    return `M ${centro(de)} ${y} Q ${(centro(de) + centro(a)) / 2} ${y - altura} ${centro(a)} ${y}`;
  };
  const ruta = () => paso().ruta ?? [];
  const tramos = createMemo(() =>
    ruta()
      .slice(1)
      .map((a, k) => [a, ruta()[k]!] as const),
  );
  const leidas = createMemo(() => new Set(paso().lecturas.map((l) => l.desde)));
  const borrada = (k: number) => {
    const v = paso().vivas;
    return v !== undefined && k < v[0];
  };
  const llenas = () => paso().t.filter((v) => v !== undefined).length;

  const enviar = (t: string) => {
    if (escalera) {
      const l = leerNumeros(t, { min: 2, max: 10, largoMin: 1, largoMax: 1 });
      if (!l.ok) return setError(l.error);
      setError("");
      setN(l.valores[0]!);
    } else {
      const l = leerMonedas(t, 14);
      if (!l.ok) return setError(l.error);
      setError("");
      setPago({ k: l.cantidad, monedas: l.monedas });
    }
    r.cargar(trazar());
  };
  const lineas = () =>
    CODIGOS[props.capitulo].map((l) => ({
      texto: l.texto,
      activa: !oculto() && l.clave === paso().linea,
    }));
  const letra = () => (celda() < 26 ? "text-[13px]" : "text-[17px]");
  const conIndice = (k: number) => celda() >= 22 || k % 2 === 0;
  const puntero = escalera ? "i" : "a";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre={puntero}
          valor={paso().a === undefined ? "·" : String(paso().a)}
        />
        <Dato
          nombre={paso().a === undefined ? "Celda" : `t[${paso().a}]`}
          valor={
            paso().a === undefined
              ? "·"
              : textoValor(paso().t[paso().a!]) || "?"
          }
          activa={paso().a !== undefined && !oculto()}
        />
        <Show when={props.capitulo === "ventana"}>
          <Dato
            nombre="Celdas en memoria"
            valor={`${llenas()} de ${largo()}`}
          />
        </Show>
        <Show when={props.capitulo === "vuelta"}>
          <Dato
            nombre="Monedas anotadas"
            valor={paso().usadas?.join(" + ") || "·"}
            activa={Boolean(paso().usadas?.length)}
          />
        </Show>
        <Show when={escalera || props.capitulo === "monedas"}>
          <Dato nombre="Celdas llenas" valor={`${llenas()} de ${largo()}`} />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Tabla de ${largo()} celdas: ${paso()
          .t.map(
            (v, k) => `t[${k}] ${v === undefined ? "vacía" : textoValor(v)}`,
          )
          .join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={paso().lecturas}>
          {(l) => (
            <path
              d={arco(l.desde, paso().a ?? l.desde)}
              fill="none"
              stroke-width={l.gana && !oculto() ? 2.5 : 1.5}
              class={
                l.gana && !oculto() ? "stroke-gold" : "stroke-foreground/40"
              }
            />
          )}
        </For>
        <For each={tramos()}>
          {([de, a]) => (
            <path
              d={arco(de, a)}
              fill="none"
              stroke-width="2.5"
              class="stroke-gold"
            />
          )}
        </For>
        <For each={indices()}>
          {(k) => (
            <g>
              <rect
                x={x0() + k * celda() + 1}
                y={cuerpo()}
                width={celda() - 2}
                height={ALTO_CELDA}
                rx="8"
                stroke-width="1.5"
                stroke-dasharray={borrada(k) ? "4 3" : undefined}
                data-foco={
                  paso().a === k || ruta().includes(k) ? "" : undefined
                }
                data-elegible={leidas().has(k) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={centro(k)}
                y={cuerpo() + ALTO_CELDA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class={`fill-current font-mono font-semibold ${letra()}`}
              >
                {textoValor(paso().t[k])}
              </text>
              <Show when={conIndice(k)}>
                <text
                  x={centro(k)}
                  y={cuerpo() + ALTO_CELDA + 15}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {k}
                </text>
              </Show>
            </g>
          )}
        </For>
        <Show when={paso().vivas}>
          {(v) => (
            <rect
              x={x0() + v()[0] * celda() + 2}
              y={cuerpo() + ALTO_CELDA + 22}
              width={Math.max(0, (v()[1] - v()[0] + 1) * celda() - 4)}
              height={6}
              rx="3"
              class="fill-gold transition-all duration-300"
            />
          )}
        </Show>
        <Show when={paso().a !== undefined}>
          <Vuelo
            x={() => centro(paso().a ?? 0)}
            y={() => cuerpo() + ALTO_CELDA + (paso().vivas ? 36 : 26)}
          >
            <path d="M0 -6 L6 4 L-6 4 Z" class="fill-gold" />
          </Vuelo>
        </Show>
      </svg>

      <ul class="m-0 flex min-h-11 list-none flex-wrap gap-1.5 p-0">
        <For each={paso().lecturas}>
          {(l) => (
            <li
              data-activa={l.gana && !oculto() ? "" : undefined}
              class="escena-estacion rounded-lg px-3 py-1.5 font-mono text-sm"
            >
              <Show when={l.moneda !== undefined}>
                <span class="text-muted-foreground">moneda {l.moneda}: </span>
              </Show>
              t[{l.desde}] = {textoValor(l.valor)}
              <Show when={l.moneda !== undefined && !oculto()}>
                {" "}
                → {textoValor(l.total)}
              </Show>
            </li>
          )}
        </For>
      </ul>

      <Show when={escalera || props.capitulo === "monedas"}>
        <Selector
          etiqueta="Caso base"
          opciones={[
            { id: "con", nombre: "Escribirlo" },
            { id: "sin", nombre: "Olvidarlo" },
          ]}
          valor={() => (conBase() ? "con" : "sin")}
          alElegir={(v) => {
            setConBase(v === "con");
            r.cargar(trazar());
          }}
        />
      </Show>

      <CampoDatos
        etiqueta={
          escalera ? "n, de 2 a 10" : "Cantidad hasta 14, y después las monedas"
        }
        inicial={escalera ? "6" : "11, 1, 3, 5"}
        accion="Llenar"
        error={error}
        alEnviar={enviar}
        {...(escalera
          ? {}
          : {
              ejemplos: [
                { nombre: "13 con 1, 4 y 6", texto: "13, 1, 4, 6" },
                { nombre: "7 con 2 y 4", texto: "7, 2, 4" },
              ],
            })}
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
