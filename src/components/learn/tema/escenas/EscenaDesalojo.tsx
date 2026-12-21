/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  leerPeticiones,
  trazarAdversarioCache,
  trazarIntercambio,
  trazarJuegoCache,
  trazarPolitica,
  type FaseCache,
  type FilaCache,
  type PasoCache,
  type Pagina,
} from "@lib/study/escenas/en-linea";
import { Cinta, finDeCinta } from "./en-linea-partes";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  "jugar" | "lru" | "fifo" | "belady" | "intercambio" | "adversario";

type Linea = { texto: string; fases?: readonly FaseCache[] };

const ACIERTO: Linea = {
  texto: "    si x está en la caché:",
  fases: ["acierto"],
};
const FALLO: Linea = {
  texto: "    poner x  # fallo",
  fases: ["fallo", "desaloja"],
};

const CODIGO: Record<Capitulo, Linea[]> = {
  jugar: [
    { texto: "función pedir(x):" },
    ACIERTO,
    { texto: "        devolver  # acierto, gratis", fases: ["acierto"] },
    { texto: "    si la caché está llena:", fases: ["elige"] },
    { texto: "        sacar una  # tú decides", fases: ["elige", "desaloja"] },
    FALLO,
  ],
  lru: [
    { texto: "función pedir(x):" },
    ACIERTO,
    {
      texto: "        pasarla al final  # la más reciente",
      fases: ["acierto"],
    },
    { texto: "        devolver" },
    { texto: "    si la caché está llena:", fases: ["elige", "desaloja"] },
    { texto: "        sacar la primera", fases: ["desaloja"] },
    { texto: "    poner x al final  # fallo", fases: ["fallo", "desaloja"] },
  ],
  fifo: [
    { texto: "función pedir(x):" },
    ACIERTO,
    { texto: "        devolver  # no cambia su turno", fases: ["acierto"] },
    { texto: "    si la caché está llena:", fases: ["elige", "desaloja"] },
    { texto: "        sacar la primera", fases: ["desaloja"] },
    { texto: "    poner x al final  # fallo", fases: ["fallo", "desaloja"] },
  ],
  belady: [
    { texto: "función pedir(x):" },
    ACIERTO,
    { texto: "        devolver", fases: ["acierto"] },
    { texto: "    si la caché está llena:", fases: ["elige", "desaloja"] },
    {
      texto: "        sacar la de próximo uso más lejano",
      fases: ["desaloja"],
    },
    FALLO,
  ],
  intercambio: [
    { texto: "# el original saca q; el cambiado, p" },
    { texto: "# p se usa más tarde que q" },
    { texto: "hasta que se pida q:", fases: ["acierto", "desaloja"] },
    {
      texto: "    el cambiado imita al original",
      fases: ["acierto", "desaloja"],
    },
    { texto: "al pedir q:", fases: ["elige"] },
    { texto: "    el original falla y el cambiado no", fases: ["elige"] },
    { texto: "fallos(cambiado) ≤ fallos(original)", fases: ["fin"] },
  ],
  adversario: [
    { texto: "función adversario(política, k):" },
    { texto: "    páginas ← k + 1 distintas", fases: ["inicio"] },
    { texto: "    repetir:", fases: ["elige", "fallo", "desaloja"] },
    {
      texto: "        x ← la que no está en la caché",
      fases: ["elige", "fallo", "desaloja"],
    },
    {
      texto: "        pedir(x)  # siempre falla",
      fases: ["fallo", "desaloja"],
    },
  ],
};

const SECUENCIA = "A B C A D B E A B";
const INICIAL = `3; ${SECUENCIA}`;

const leer = (texto: string) => leerPeticiones(texto);
const EJEMPLO = leer(INICIAL);
const seqInicial = EJEMPLO.ok ? EJEMPLO.secuencia : [];

const EJEMPLOS: { nombre: string; texto: string }[] = [
  { nombre: "En círculo", texto: "3; A B C D A B C D" },
  { nombre: "Dos lugares", texto: "2; A B A C B A" },
];

const ALTO_FILA = 92;
const HUECO = 8;
const NOMBRES = 44;

function Pieza(props: {
  fila: () => FilaCache;
  pagina: Pagina;
  xDe: (i: number) => number;
  y: () => number;
  lado: () => number;
  elegible: () => boolean;
  alElegir: () => void;
}) {
  const i = () => props.fila().paginas.indexOf(props.pagina);
  const dentro = () => i() >= 0;
  const x = createMemo<number>((antes) =>
    dentro() ? props.xDe(i()) : (antes ?? props.xDe(0)),
  );
  const y = () => (dentro() ? props.y() : props.y() + 26);
  const teclas = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    props.alElegir();
  };
  return (
    <Vuelo
      x={x}
      y={y}
      class={[
        "transition-opacity duration-300",
        { "pointer-events-none opacity-0": !dentro() },
      ]}
    >
      <g
        role={props.elegible() ? "button" : undefined}
        tabindex={props.elegible() ? 0 : undefined}
        aria-label={props.elegible() ? `Sacar ${props.pagina}` : undefined}
        class={props.elegible() ? "cursor-pointer focus-ring" : ""}
        onClick={() => props.elegible() && props.alElegir()}
        onKeyDown={teclas}
      >
        <rect
          width={props.lado()}
          height="44"
          rx="10"
          stroke-width="1.5"
          data-foco={props.fila().foco === props.pagina ? "" : undefined}
          data-elegible={props.elegible() ? "" : undefined}
          class="escena-cubeta transition-colors duration-200"
        />
        <text
          x={props.lado() / 2}
          y={28}
          text-anchor="middle"
          class="fill-current font-mono text-[18px] font-semibold"
        >
          {props.pagina}
        </text>
      </g>
    </Vuelo>
  );
}

export default function EscenaDesalojo(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const juega = c === "jugar" || c === "adversario";
  const [error, setError] = createSignal("");
  const [seq, setSeq] = createSignal<readonly Pagina[]>(seqInicial);
  const [k, setK] = createSignal(3);
  const [decisiones, setDecisiones] = createSignal<readonly Pagina[]>([]);
  const [conLru, setConLru] = createSignal(false);

  const trazar = (): PasoCache[] => {
    if (c === "jugar") return trazarJuegoCache(seq(), k(), decisiones());
    if (c === "adversario")
      return trazarAdversarioCache(k(), decisiones(), conLru());
    if (c === "intercambio") return trazarIntercambio(seq(), k());
    return trazarPolitica(seq(), k(), c);
  };
  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const varias = () => paso().filas.length > 1;
  const margen = () => (varias() ? NOMBRES : 0);
  const celda = () =>
    Math.min(40, (W() - margen()) / Math.max(1, paso().cinta.length));
  const x0 = () =>
    margen() + (W() - margen() - celda() * paso().cinta.length) / 2;

  const lado = () => Math.min(64, (W() - (paso().k - 1) * HUECO) / paso().k);
  const xCaja = (i: number) => {
    const total = paso().k * lado() + (paso().k - 1) * HUECO;
    return (W() - total) / 2 + i * (lado() + HUECO);
  };
  const yFilas = () => finDeCinta(paso().filas.length) + 10;
  const yFila = (j: number) => yFilas() + j * ALTO_FILA;
  const alto = () => yFila(paso().filas.length);
  const titulo = (f: FilaCache) =>
    `${f.nombre} · ${f.fallos} ${f.fallos === 1 ? "fallo" : "fallos"}${f.sale ? ` · sale ${f.sale}` : ""}`;

  const sacar = (pagina: Pagina) => {
    if (!paso().elegibles?.includes(pagina)) return;
    const i = r.i();
    setDecisiones([...decisiones(), pagina]);
    flush();
    r.cargar(trazar());
    flush();
    r.irA(Math.min(r.pasos().length - 1, c === "adversario" ? i + 1 : i));
  };

  const enviar = (texto: string) => {
    if (c === "adversario") {
      const l = leerNumeros(texto, {
        min: 2,
        max: 4,
        largoMin: 1,
        largoMax: 1,
      });
      if (!l.ok) return setError(l.error);
      setError("");
      setK(l.valores[0]!);
      setDecisiones([]);
      flush();
      return r.cargar(trazar());
    }
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    if (c === "intercambio" && !trazarIntercambio(l.secuencia, l.k).length)
      return setError(
        "Con estas peticiones ningún desalojo tiene dos opciones distintas. Prueba con más páginas.",
      );
    setError("");
    setK(l.k);
    setSeq(l.secuencia);
    setDecisiones([]);
    flush();
    r.cargar(trazar());
  };
  const alternarLru = () => {
    setConLru(!conLru());
    setDecisiones([]);
    flush();
    r.cargar(trazar());
  };

  const lineas = () =>
    CODIGO[c].map((l) => ({
      texto: l.texto,
      activa:
        !(r.espera() && !juega) && (l.fases?.includes(paso().fase) ?? false),
    }));
  const descripcion = () => {
    const p = paso();
    const caches = p.filas
      .map(
        (f) =>
          `${f.nombre}: ${f.paginas.join(", ") || "vacía"}, ${f.fallos} fallos`,
      )
      .join(". ");
    return `Petición ${p.pos + 1} de ${p.cinta.length}. ${caches}.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <svg
        role="group"
        aria-label={descripcion()}
        viewBox={`0 0 ${W()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Cinta
          cinta={() => paso().cinta}
          pos={() => paso().pos}
          x0={x0}
          celda={celda}
          lineas={() => paso().filas}
          resaltar={() => paso().resaltar}
          conNombres={varias}
        />
        <For keyed={false} each={paso().filas}>
          {(f, j) => (
            <g>
              <text
                x={0}
                y={yFila(j) + 12}
                class="fill-foreground text-[13px] font-semibold"
              >
                {titulo(f())}
              </text>
              <For keyed={false} each={Array.from({ length: paso().k })}>
                {(_, i) => (
                  <rect
                    x={xCaja(i)}
                    y={yFila(j) + 20}
                    width={lado()}
                    height="44"
                    rx="10"
                    stroke-width="1.5"
                    stroke-dasharray="4 4"
                    class="fill-transparent stroke-border"
                  />
                )}
              </For>
              <Show when={paso().orden && j === 0}>
                <text
                  x={xCaja(0)}
                  y={yFila(j) + 80}
                  class="fill-muted-foreground text-[12px]"
                >
                  ← sale primero
                </text>
              </Show>
              <Show when={f().notas}>
                <For keyed={false} each={f().paginas}>
                  {(p, i) => (
                    <text
                      x={xCaja(i) + lado() / 2}
                      y={yFila(j) + 80}
                      text-anchor="middle"
                      class="fill-muted-foreground font-mono text-[12px]"
                    >
                      {f().notas?.[p()]}
                    </text>
                  )}
                </For>
              </Show>
              <For each={paso().todas}>
                {(pagina) => (
                  <Pieza
                    fila={f}
                    pagina={pagina}
                    xDe={xCaja}
                    y={() => yFila(j) + 20}
                    lado={lado}
                    elegible={() => Boolean(paso().elegibles?.includes(pagina))}
                    alElegir={() => sacar(pagina)}
                  />
                )}
              </For>
            </g>
          )}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        ✓ acierto, ✕ fallo. Cada petición que falla trae su página de abajo, que
        es lo lento.
      </p>

      <Show when={juega && r.espera()}>
        <div
          role="group"
          aria-label="Qué página sacar"
          class="flex flex-wrap gap-2"
        >
          <For each={paso().elegibles}>
            {(p) => (
              <button type="button" class={BOTON} onClick={() => sacar(p)}>
                Sacar {p}
              </button>
            )}
          </For>
        </div>
      </Show>

      <Show when={c === "adversario"}>
        <button
          type="button"
          aria-pressed={conLru() ? "true" : "false"}
          class={conLru() ? PRINCIPAL : BOTON}
          onClick={alternarLru}
        >
          {conLru() ? "Elegir yo" : "Que elija LRU"}
        </button>
      </Show>

      <CampoDatos
        etiqueta={c === "adversario" ? "k, de 2 a 4" : "k; peticiones"}
        inicial={c === "adversario" ? "3" : INICIAL}
        accion={juega ? "Empezar de nuevo" : "Ejecutar"}
        error={error}
        alEnviar={enviar}
        ejemplos={
          c === "adversario"
            ? [
                { nombre: "k = 2", texto: "2" },
                { nombre: "k = 4", texto: "4" },
              ]
            : EJEMPLOS
        }
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={juega ? () => undefined : r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}
