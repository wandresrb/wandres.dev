/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  minimoPreguntas,
  pesar,
  trazarPesadas,
  type Lado,
  type PasoPesada,
} from "@lib/study/escenas/cotas-inferiores";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  usarAncho,
  usarPasos,
  usarSinPasos,
  Vuelo,
} from "./alg-pasos";
import { Dicho, Pulsable, RAIZ, usarJuego } from "./cotas-partes";

export type Capitulo = "jugar" | "receta";

const PESAR = [
  "función balanza(izq, der):",
  "    L ← sospechosas en izq",
  "    D ← sospechosas en der",
  "    F ← sospechosas fuera",
  "    sospechosas ← el mayor de L, D, F",
  "    devolver lo que ese grupo obliga a decir",
];

const RECETA: { texto: string; fases?: readonly PasoPesada["fase"][] }[] = [
  { texto: "función hallar(monedas):" },
  { texto: "    mientras queden 2 o más:", fases: ["inicio"] },
  { texto: "        partir en 3 grupos parejos", fases: ["pone"] },
  { texto: "        pesar dos grupos iguales", fases: ["pone"] },
  { texto: "        si un plato baja:", fases: ["pesa"] },
  { texto: "            seguir con ese grupo", fases: ["pesa"] },
  { texto: "        si no:", fases: ["pesa"] },
  { texto: "            seguir con el de fuera", fases: ["pesa"] },
  { texto: "    devolver la que queda", fases: ["fin"] },
];

const CELDA = 52;

function Balanza(props: {
  W: number;
  L: number;
  D: number;
  lado?: Lado | undefined;
}) {
  const cx = () => props.W / 2;
  const brazo = () => Math.min(100, props.W / 2 - 42);
  const inclina = () =>
    props.lado === "izquierda" ? 14 : props.lado === "derecha" ? -14 : 0;
  const yIzq = () => 34 + inclina();
  const yDer = () => 34 - inclina();
  const Plato = (p: {
    x: () => number;
    y: () => number;
    cuenta: () => number;
    nombre: string;
  }) => (
    <Vuelo x={p.x} y={p.y}>
      <line y1={0} y2={22} stroke-width="1.5" class="stroke-muted-foreground" />
      <path
        d="M-38 22 Q0 44 38 22 Z"
        stroke-width="1.5"
        class="escena-cubeta"
      />
      <text
        y={38}
        text-anchor="middle"
        class="fill-current font-mono text-[14px] font-semibold"
      >
        {p.cuenta()}
      </text>
    </Vuelo>
  );
  return (
    <svg
      role="img"
      aria-label={`Balanza con ${props.L} monedas a la izquierda y ${props.D} a la derecha. ${props.lado === "iguales" ? "Platos iguales." : props.lado ? `Baja el plato ${props.lado === "izquierda" ? "izquierdo" : "derecho"}.` : "Sin pesar."}`}
      viewBox={`0 0 ${props.W} 104`}
      class="h-auto w-full text-foreground"
    >
      <path
        d={`M${cx()} 34 L${cx() - 12} 100 L${cx() + 12} 100 Z`}
        class="fill-foreground/15"
      />
      <line
        x1={cx() - brazo()}
        y1={yIzq()}
        x2={cx() + brazo()}
        y2={yDer()}
        stroke-width="3"
        class="stroke-foreground transition-all duration-500"
      />
      <circle cx={cx()} cy={34} r="5" class="fill-gold" />
      <Plato
        x={() => cx() - brazo()}
        y={yIzq}
        cuenta={() => props.L}
        nombre="izquierda"
      />
      <Plato
        x={() => cx() + brazo()}
        y={yDer}
        cuenta={() => props.D}
        nombre="derecha"
      />
    </svg>
  );
}

type Sitio = "fuera" | "izq" | "der";

interface Moneda {
  sospechosa: boolean;
  sitio: Sitio;
  aria?: string | undefined;
  alTocar?: (() => void) | undefined;
}

const TAG: Record<Sitio, string> = { fuera: "", izq: "izq", der: "der" };

function Monedas(props: {
  W: number;
  monedas: readonly Moneda[];
  aria: string;
}) {
  const cols = () => Math.max(3, Math.min(9, Math.floor(props.W / CELDA)));
  const ancho = () => props.W / cols();
  const filas = () => Math.ceil(props.monedas.length / cols());
  return (
    <svg
      role="group"
      aria-label={props.aria}
      viewBox={`0 0 ${props.W} ${filas() * CELDA}`}
      class="h-auto w-full text-foreground"
    >
      <For keyed={false} each={props.monedas}>
        {(m, k) => {
          const cx = () => (k % cols()) * ancho() + ancho() / 2;
          const cy = () => Math.floor(k / cols()) * CELDA + CELDA / 2;
          const dibujo = (
            <>
              <circle
                cx={cx()}
                cy={cy()}
                r="23"
                stroke-width="1.5"
                data-foco={m().sitio !== "fuera" ? "" : undefined}
                class={[
                  "escena-cubeta transition-all duration-200",
                  m().sospechosa ? "" : "opacity-35",
                ]}
              />
              <text
                x={cx()}
                y={m().sitio === "fuera" ? cy() + 5 : cy() - 2}
                text-anchor="middle"
                class={[
                  "fill-current font-mono text-[14px] font-semibold",
                  m().sospechosa ? "" : "opacity-40",
                ]}
              >
                {k + 1}
              </text>
              <Show when={m().sitio !== "fuera"}>
                <text
                  x={cx()}
                  y={cy() + 12}
                  text-anchor="middle"
                  class="fill-muted-foreground text-[11px]"
                >
                  {TAG[m().sitio]}
                </text>
              </Show>
            </>
          );
          return (
            <Show when={m().alTocar} fallback={dibujo}>
              {(alTocar) => (
                <Pulsable aria={m().aria ?? ""} alTocar={alTocar()}>
                  {dibujo}
                </Pulsable>
              )}
            </Show>
          );
        }}
      </For>
    </svg>
  );
}

const SIGUE: Record<Sitio, Sitio> = { fuera: "izq", izq: "der", der: "fuera" };
const DONDE: Record<Sitio, string> = {
  fuera: "fuera",
  izq: "en el plato izquierdo",
  der: "en el plato derecho",
};

function Juego() {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const [n, setN] = createSignal(9);
  const todas = (m: number) => Array.from({ length: m }, (_, i) => i);
  const [vivas, setVivas] = createSignal<readonly number[]>(todas(9));
  const [sitios, setSitios] = createSignal<readonly Sitio[]>(
    todas(9).map((): Sitio => "fuera"),
  );
  const [q, setQ] = createSignal(0);
  const [ultima, setUltima] = createSignal<{
    lado: Lado;
    L: number;
    D: number;
  }>();
  const [dicho, setDicho] = createSignal("");
  const [error, setError] = createSignal("");
  usarJuego(() => raiz);

  const cota = () => minimoPreguntas(n(), 3);
  const acabo = () => vivas().length === 1;
  const lado = (s: Sitio) => sitios().flatMap((x, i) => (x === s ? [i] : []));
  const parejos = () =>
    lado("izq").length > 0 && lado("izq").length === lado("der").length;
  const empezar = (m: number) => {
    setN(m);
    setVivas(todas(m));
    setSitios(todas(m).map((): Sitio => "fuera"));
    setQ(0);
    setUltima(undefined);
    setDicho("");
  };
  const mover = (k: number) => {
    if (acabo()) return;
    setUltima(undefined);
    setSitios(sitios().map((s, i) => (i === k ? SIGUE[s] : s)));
  };
  const pesarAhora = () => {
    if (!parejos() || acabo()) return;
    const [izq, der] = [lado("izq"), lado("der")];
    const r = pesar(vivas(), izq, der);
    setQ(q() + 1);
    flush();
    setVivas(r.vivas);
    setUltima({ lado: r.lado, L: izq.length, D: der.length });
    setSitios(sitios().map((): Sitio => "fuera"));
    const texto =
      r.lado === "iguales"
        ? "Platos iguales: la pesada está fuera."
        : `Baja el plato ${r.lado === "izquierda" ? "izquierdo" : "derecho"}: la pesada está ahí.`;
    setDicho(
      r.vivas.length === 1
        ? `${texto} Es la moneda ${r.vivas[0]! + 1}, con ${q()} ${q() === 1 ? "pesada" : "pesadas"}. La cuenta pedía ${cota()}.`
        : `${texto} Quedan ${r.vivas.length} sospechosas.`,
    );
  };
  const relato = () =>
    dicho() ||
    "Toca una moneda para ponerla en un plato: una vez a la izquierda, otra a la derecha, otra fuera. Esta balanza juega en tu contra: siempre deja el grupo más grande de sospechosas.";
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 2, max: 27, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    empezar(l.valores[0]!);
  };
  const monedas = (): Moneda[] =>
    sitios().map((sitio, k) => ({
      sitio,
      sospechosa: vivas().includes(k),
      aria: `Moneda ${k + 1}, ${DONDE[sitio]}. Pasarla a ${DONDE[SIGUE[sitio]]}.`,
      alTocar: () => mover(k),
    }));
  const lineas = () =>
    PESAR.map((texto, k) => ({
      texto,
      activa: ultima() !== undefined && k >= 4,
    }));

  return (
    <div ref={raiz} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Pesadas" valor={String(q())} activa={acabo()} />
        <Dato nombre="Sospechosas" valor={String(vivas().length)} />
        <Dato nombre="3^q ≥ n pide" valor={String(cota())} />
      </div>
      <Balanza
        W={W()}
        L={ultima()?.L ?? lado("izq").length}
        D={ultima()?.D ?? lado("der").length}
        lado={ultima()?.lado}
      />
      <Monedas W={W()} monedas={monedas()} aria={`${n()} monedas`} />
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class={PRINCIPAL}
          disabled={!parejos() || acabo()}
          onClick={pesarAhora}
        >
          Pesar
        </button>
        <button type="button" class={BOTON} onClick={() => empezar(n())}>
          Otra partida
        </button>
      </div>
      <Show when={!parejos() && lado("izq").length + lado("der").length > 0}>
        <p class="m-0 type-caption text-muted-foreground">
          Pon la misma cantidad en cada plato.
        </p>
      </Show>
      <CampoDatos
        etiqueta="Monedas, de 2 a 27"
        inicial="9"
        accion="Jugar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "3", texto: "3" },
          { nombre: "27", texto: "27" },
        ]}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Dicho texto={relato()} />
      </Lateral>
    </div>
  );
}

function Receta() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoPesada>(
    () => raiz,
    () => trazarPesadas(9, 4),
  );
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const paso = r.paso;
  const monedas = (): Moneda[] =>
    Array.from({ length: paso().n }, (_, k) => ({
      sospechosa: paso().vivas.includes(k),
      sitio:
        paso().fase === "pone" || paso().fase === "pesa"
          ? paso().izq.includes(k)
            ? "izq"
            : paso().der.includes(k)
              ? "der"
              : "fuera"
          : "fuera",
    }));
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 1, max: 27, largoMin: 2, largoMax: 2 });
    if (!l.ok) return setError("Escribe las monedas y cuál pesa más.");
    const [n, x] = [l.valores[0]!, l.valores[1]!];
    if (n < 2) return setError("Hacen falta al menos 2 monedas.");
    if (x > n) return setError(`La moneda pesada debe estar entre 1 y ${n}.`);
    setError("");
    r.cargar(trazarPesadas(n, x - 1));
  };
  const lineas = () =>
    RECETA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Pesadas" valor={String(paso().q)} />
        <Dato
          nombre="Sospechosas"
          valor={String(paso().vivas.length)}
          activa={paso().fase === "pesa"}
        />
        <Dato nombre="3^q ≥ n pide" valor={String(paso().cota)} />
      </div>
      <Balanza
        W={W()}
        L={paso().izq.length}
        D={paso().der.length}
        lado={paso().lado}
      />
      <Monedas W={W()} monedas={monedas()} aria={`${paso().n} monedas`} />
      <CampoDatos
        etiqueta="Monedas y cuál pesa más"
        inicial="9, 5"
        accion="Pesar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "9, 8", texto: "9, 8" },
          { nombre: "27, 14", texto: "27, 14" },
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

export default function EscenaPesadas(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "jugar"} fallback={<Receta />}>
      <Juego />
    </Show>
  );
}
