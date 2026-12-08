/** @jsxImportSource @solidjs/web */
import { For, Show, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { reparto } from "@lib/study/escenas/costo-hash";
import { BOTON, Lateral, usarControl } from "./comun";
import {
  CURVA,
  Composicion,
  Secuencia,
  tramo,
  usarFotogramas,
  usarFotograma,
} from "./fotogramas";

const ANCHO = 1000;
const ALTO = 460;
const BASE = ALTO - 44;
const TECHO = 24;
const CLAVES = 48;
const PRIMERAS = 12;

const CAPITULOS = [
  {
    nombre: "Llenar",
    desde: 0,
    hasta: 120,
    texto:
      "Doce claves caen en ocho cubetas. Unas cadenas quedan largas y otras cortas.",
    lineas: [],
  },
  {
    nombre: "La media",
    desde: 120,
    hasta: 240,
    texto:
      "Si repartes las 12 claves entre las 8 cubetas, cada una tiene 1,5 de media. Ese número es α.",
    lineas: [0],
  },
  {
    nombre: "Buscar",
    desde: 240,
    hasta: 360,
    texto:
      "Buscar recorre una sola cadena, clave por clave. Por eso el trabajo se parece a α.",
    lineas: [3, 4],
  },
  {
    nombre: "Sin crecer",
    desde: 360,
    hasta: 510,
    texto:
      "Si llegan más claves y la tabla no crece, α sube a 6. Cada búsqueda es seis veces más larga.",
    lineas: [1],
  },
  {
    nombre: "Crecer",
    desde: 510,
    hasta: 660,
    texto:
      "Crecer sube m. Las mismas 48 claves se reparten en 64 cubetas y α baja a 0,75.",
    lineas: [1, 2],
  },
  {
    nombre: "Mil millones",
    desde: 660,
    hasta: 810,
    texto:
      "Lo que importa no es n, es α. Con mil millones de claves y α en 0,75, buscar cuesta lo mismo.",
    lineas: [0],
  },
  {
    nombre: "Prueba tú",
    desde: 810,
    hasta: 810,
    texto: "",
    lineas: [0, 1],
  },
] as const;

const FIN = 810;
const ULTIMO = CAPITULOS.length - 1;

const CODIGO = [
  "α ← t.n / t.m",
  "si α > 0,75:",
  "    crecer(t)  # sube m, baja α",
  "c ← hash(clave) mod t.m",
  "para cada par en t.cubetas[c]: ...",
];

interface Caja {
  x: number;
  y: number;
  lado: number;
}

function colocar(n: number, m: number) {
  const { cubeta, posicion, mayor } = reparto(n, m);
  const celda = ANCHO / m;
  const lado = Math.min(34, celda * 0.76);
  const paso = Math.min(lado + 4, (BASE - TECHO) / Math.max(1, mayor));
  const cajas: Caja[] = cubeta.map((b, i) => ({
    x: celda * (b + 0.5) - lado / 2,
    y: BASE - 8 - (posicion[i]! + 1) * paso,
    lado,
  }));
  return { cajas, paso, celda };
}

const EN_8 = colocar(CLAVES, 8);
const EN_64 = colocar(CLAVES, 64);
const EN_8_CUBETA = reparto(CLAVES, 8).cubeta;

const llegada = (i: number) =>
  i < PRIMERAS ? 8 + i * 8 : 372 + (i - PRIMERAS) * 3;

const cuantas = (f: number) => {
  let n = 0;
  for (let i = 0; i < CLAVES; i++) if (f >= llegada(i) + 8) n++;
  return n;
};

const CADENA = (() => {
  const { cubeta } = reparto(PRIMERAS, 8);
  const cadenas = Array.from({ length: 8 }, (_, b) =>
    cubeta.flatMap((c, i) => (c === b ? [i] : [])),
  );
  return cadenas.find((c) => c.length === 2) ?? [0];
})();

const uno = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });
const entero = (v: number) => Math.round(v).toLocaleString("es");

function Rotulo() {
  const f = usarFotograma();
  const entra = () => tramo(f(), [0, 14], [0, 1], CURVA.entra);
  return (
    <g opacity={entra()} transform={`translate(0 ${(1 - entra()) * 14})`}>
      <text
        x={ANCHO / 2}
        y={92}
        text-anchor="middle"
        class="fill-foreground font-mono text-[44px] font-semibold"
      >
        α = n / m
      </text>
      <text
        x={ANCHO / 2}
        y={136}
        text-anchor="middle"
        opacity={tramo(f(), [22, 36], [0, 1], CURVA.entra)}
        class="fill-gold-text font-mono text-[30px]"
      >
        12 / 8 = 1,5
      </text>
    </g>
  );
}

function Escala(props: { n: () => number }) {
  const f = usarFotograma();
  return (
    <g opacity={tramo(f(), [10, 26], [0, 1], CURVA.entra)}>
      <text
        x={ANCHO / 2}
        y={190}
        text-anchor="middle"
        class="fill-foreground font-mono text-[64px] font-semibold"
      >
        {entero(props.n())}
      </text>
      <text
        x={ANCHO / 2}
        y={236}
        text-anchor="middle"
        class="fill-muted-foreground text-[24px]"
      >
        claves
      </text>
      <text
        x={ANCHO / 2}
        y={306}
        text-anchor="middle"
        class="fill-gold-text font-mono text-[40px] font-semibold"
      >
        α = 0,75
      </text>
    </g>
  );
}

function Dato(props: { nombre: string; valor: string; alerta?: boolean }) {
  return (
    <div
      data-activa={props.alerta ? "" : undefined}
      class="escena-estacion flex min-w-[40%] flex-1 flex-col gap-0.5 rounded-2xl px-4 py-2 sm:min-w-0"
    >
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <span class="truncate font-mono text-lg font-semibold">
        {props.valor}
      </span>
    </div>
  );
}

export default function EscenaCarga() {
  let raiz: HTMLDivElement | undefined;
  const { frame, sonando, sonar, pausar, ir } = usarFotogramas(FIN, () => raiz);
  const [libreN, setLibreN] = createSignal(36);
  const [libreM, setLibreM] = createSignal(16);

  const capitulo = createMemo(() => {
    const f = frame();
    if (f >= FIN) return sonando() ? ULTIMO - 1 : ULTIMO;
    return CAPITULOS.findIndex((c) => f >= c.desde && f < c.hasta);
  });
  const libre = () => capitulo() === ULTIMO;
  const enLibre = createMemo(() => colocar(libreN(), libreM()));

  const crece = () => tramo(frame(), [536, 590], [0, 1]);
  const escala = () =>
    tramo(frame(), [660, 760], [Math.log(48), Math.log(1e9)]);
  const nActual = () => {
    if (libre()) return libreN();
    return frame() >= 660 ? Math.exp(escala()) : cuantas(frame());
  };
  const mActual = () => {
    if (libre()) return libreM();
    if (frame() >= 660) return nActual() / 0.75;
    return Math.round(tramo(frame(), [536, 590], [8, 64]));
  };
  const alfa = () => nActual() / Math.max(1, mActual());
  const alerta = () => alfa() > 0.75 && frame() >= 360 && frame() < 590;

  const comparaciones = () => {
    const f = frame();
    if (libre()) return `≈ ${uno(Math.max(1, alfa()))}`;
    if (f < 240) return "·";
    if (f < 360)
      return String(
        Math.min(CADENA.length, Math.max(0, Math.floor((f - 262) / 30) + 1)),
      );
    return `≈ ${uno(Math.max(1, alfa()))}`;
  };

  const lineaAlfa = () => {
    if (libre()) return BASE - 8 - alfa() * enLibre().paso;
    const paso = EN_8.paso + (EN_64.paso - EN_8.paso) * crece();
    return BASE - 8 - Math.min(alfa(), 40) * paso;
  };
  const verLinea = () =>
    libre() ? 1 : frame() < 660 ? tramo(frame(), [126, 150], [0, 1]) : 0;

  const caja = (i: number): Caja => {
    if (libre()) return enLibre().cajas[i] ?? { x: 0, y: 0, lado: 0 };
    const a = EN_8.cajas[i]!;
    const b = EN_64.cajas[i]!;
    const inicio = 536 + (i / CLAVES) * 15;
    const t = tramo(frame(), [inicio, inicio + 24], [0, 1]);
    const salto = Math.sin(Math.PI * t) * 46;
    const caida = tramo(
      frame(),
      [llegada(i), llegada(i) + 12],
      [-54, 0],
      CURVA.entra,
    );
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t - salto + caida,
      lado: a.lado + (b.lado - a.lado) * t,
    };
  };
  const opacidad = (i: number) => {
    if (libre()) return i < libreN() ? 1 : 0;
    return (
      tramo(frame(), [llegada(i), llegada(i) + 8], [0, 1], CURVA.entra) *
      tramo(frame(), [664, 690], [1, 0.1])
    );
  };
  const mirada = () => {
    const f = frame();
    if (libre() || f < 262 || f >= 345) return undefined;
    return CADENA[Math.min(CADENA.length - 1, Math.floor((f - 262) / 30))];
  };
  const cubetaBase = (j: number) => {
    if (libre()) {
      const w = ANCHO / libreM();
      return { x: j * w + 1.5, w: w - 3, o: j < libreM() ? 1 : 0 };
    }
    const t = crece();
    const xa = (ANCHO / 8) * (j % 8);
    const xb = (ANCHO / 64) * j;
    const wa = ANCHO / 8;
    const wb = ANCHO / 64;
    return {
      x: xa + (xb - xa) * t + 1.5,
      w: wa + (wb - wa) * t - 3,
      o: tramo(frame(), [664, 690], [1, 0.1]),
    };
  };
  const destello = (j: number) => {
    const f = frame();
    if (libre() || f > 130 || j >= 8) return 0;
    let v = 0;
    for (let i = 0; i < PRIMERAS; i++) {
      if (EN_8_CUBETA[i] !== j) continue;
      const a = llegada(i) + 10;
      if (f >= a && f < a + 16) v = Math.max(v, 1 - (f - a) / 16);
    }
    return v;
  };

  const irA = (c: number) => {
    const cap = CAPITULOS[c]!;
    if (c === ULTIMO) ir(FIN);
    else {
      ir(cap.desde);
      sonar(cap.hasta);
    }
  };

  usarControl(() => raiz, {
    siguiente: () => {
      if (capitulo() >= ULTIMO) return false;
      irA(capitulo() + 1);
      return true;
    },
    anterior: () => {
      if (capitulo() <= 0) return false;
      irA(capitulo() - 1);
      return true;
    },
    alternar: () => {
      if (sonando()) pausar();
      else {
        if (libre()) ir(0);
        sonar();
      }
    },
    pausar,
    estado: () => ({
      i: Math.max(0, capitulo()),
      total: CAPITULOS.length,
      sonando: sonando(),
      bloqueada: false,
    }),
  });

  onSettled(() => {
    sonar(CAPITULOS[0].hasta);
  });

  const relato = () => {
    if (!libre()) return CAPITULOS[Math.max(0, capitulo())]!.texto;
    const a = uno(alfa());
    return alfa() > 0.75
      ? `α = ${a}: por encima de 0,75, esta tabla ya tendría que crecer.`
      : `α = ${a}: las cadenas son cortas y buscar sigue siendo O(1).`;
  };
  const lineas = () =>
    CODIGO.map((texto, i) => ({
      texto,
      activa: (
        CAPITULOS[Math.max(0, capitulo())]!.lineas as readonly number[]
      ).includes(i),
    }));

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="n, claves" valor={entero(nActual())} />
        <Dato nombre="m, cubetas" valor={entero(mActual())} />
        <Dato nombre="α" valor={uno(alfa())} alerta={alerta()} />
        <Dato nombre="Comparaciones" valor={comparaciones()} />
      </div>

      <svg
        role="img"
        aria-label={`${entero(nActual())} claves en ${entero(mActual())} cubetas: α vale ${uno(alfa())}`}
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <Composicion value={frame}>
          <For each={Array.from({ length: 64 }, (_, j) => j)}>
            {(j) => (
              <rect
                x={cubetaBase(j).x}
                width={Math.max(0, cubetaBase(j).w)}
                y={BASE}
                height={14}
                rx={Math.min(5, cubetaBase(j).w / 2)}
                opacity={cubetaBase(j).o}
                class="carga-cubeta"
                data-destello={destello(j) > 0.5 ? "" : undefined}
              />
            )}
          </For>
          <For each={Array.from({ length: 8 }, (_, b) => b)}>
            {(b) => (
              <text
                x={(ANCHO / 8) * (b + 0.5)}
                y={BASE + 34}
                text-anchor="middle"
                opacity={libre() ? 0 : 1 - crece()}
                class="fill-muted-foreground font-mono text-[18px]"
              >
                {b}
              </text>
            )}
          </For>
          <For each={Array.from({ length: CLAVES }, (_, i) => i)}>
            {(i) => (
              <rect
                x={caja(i).x}
                y={caja(i).y}
                width={caja(i).lado}
                height={caja(i).lado}
                rx={Math.min(7, caja(i).lado * 0.24)}
                opacity={opacidad(i)}
                data-mirada={mirada() === i ? "" : undefined}
                class="carga-clave"
              />
            )}
          </For>
          <g opacity={verLinea()}>
            <line
              x1={0}
              x2={ANCHO}
              y1={lineaAlfa()}
              y2={lineaAlfa()}
              stroke-width="2.5"
              stroke-dasharray="10 7"
              class={alerta() ? "stroke-destructive" : "stroke-gold"}
            />
            <text
              x={ANCHO - 4}
              y={Math.max(30, lineaAlfa() - 10)}
              text-anchor="end"
              class="fill-foreground font-mono text-[22px] font-semibold"
            >
              media = α
            </text>
          </g>
          <Secuencia desde={126} duracion={114}>
            <Rotulo />
          </Secuencia>
          <Secuencia desde={664} duracion={146}>
            <Escala n={() => nActual()} />
          </Secuencia>
        </Composicion>
      </svg>

      <Show
        when={libre()}
        fallback={
          <label class="flex min-h-11 items-center gap-3 type-caption text-muted-foreground">
            <span class="shrink-0">Tiempo</span>
            <input
              type="range"
              min="0"
              max={FIN}
              step="1"
              value={frame()}
              class="min-w-0 flex-1 accent-(--gold)"
              onInput={(e) => ir(e.currentTarget.valueAsNumber)}
            />
          </label>
        }
      >
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="flex min-h-11 items-center gap-3 type-caption text-muted-foreground">
            <span class="w-20 shrink-0">n, claves</span>
            <input
              type="range"
              min="0"
              max={CLAVES}
              value={libreN()}
              class="min-w-0 flex-1 accent-(--gold)"
              onInput={(e) => setLibreN(e.currentTarget.valueAsNumber)}
            />
          </label>
          <label class="flex min-h-11 items-center gap-3 type-caption text-muted-foreground">
            <span class="w-20 shrink-0">m, cubetas</span>
            <input
              type="range"
              min="1"
              max="64"
              value={libreM()}
              class="min-w-0 flex-1 accent-(--gold)"
              onInput={(e) => setLibreM(e.currentTarget.valueAsNumber)}
            />
          </label>
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <p aria-live={sonando() ? "off" : "polite"} class="m-0 type-body">
          {relato()}
        </p>
        <Show when={libre()}>
          <button
            type="button"
            class={`${BOTON} self-start`}
            onClick={() => irA(0)}
          >
            Volver a verlo
          </button>
        </Show>
      </Lateral>
    </div>
  );
}
