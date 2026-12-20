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
  Heap,
  familia,
  leerLista,
  leerValor,
  padre,
  type Fase,
  type Codigo,
  type PasoHeap,
  type Sentido,
} from "@lib/study/escenas/heap";
import {
  guionHeap,
  type Capitulo as CapituloHeap,
} from "@lib/study/escenas/heap-guiones";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import {
  Cuenta,
  Ficha,
  Hueco,
  Nota,
  arco,
  type Caja,
  type Tono,
} from "./piezas-heap";
import { CAMPO, Rotulo } from "./piezas-pila-cola";

export type Capitulo = CapituloHeap;

type Linea = { texto: string; fases?: readonly Fase[] };

const SUBIR: readonly Linea[] = [
  { texto: "función subir(a, i):" },
  { texto: "    mientras i > 0 y a[i] < a[(i − 1) / 2]:", fases: ["compara"] },
  { texto: "        intercambiar a[i] y a[(i − 1) / 2]", fases: ["sube"] },
  { texto: "        i ← (i − 1) / 2", fases: ["sube"] },
];
const PUSH: readonly Linea[] = [
  ...SUBIR,
  { texto: "función push(a, x):" },
  { texto: "    si a está lleno: crecer(a)", fases: ["crece"] },
  { texto: "    agregar x al final de a", fases: ["escribe"] },
  {
    texto: "    subir(a, longitud(a) − 1)",
    fases: ["compara", "sube", "para"],
  },
];
const bajar = (elige: string, signo: string): readonly Linea[] => [
  { texto: "función bajar(a, i):" },
  { texto: "    mientras 2 * i + 1 < longitud(a):" },
  { texto: `        h ← ${elige}`, fases: ["elige"] },
  { texto: `        si a[i] ${signo} a[h]: devolver`, fases: ["para"] },
  { texto: "        intercambiar a[i] y a[h]", fases: ["baja"] },
  { texto: "        i ← h", fases: ["baja"] },
];
const CIERRE_POP: readonly Linea[] = [
  { texto: "función pop(a):" },
  { texto: "    si longitud(a) = 0: devolver nada", fases: ["vacia"] },
  { texto: "    menor ← a[0]", fases: ["guarda"] },
  { texto: "    a[0] ← a[longitud(a) − 1]", fases: ["ultimo"] },
  { texto: "    quitar el último valor de a", fases: ["ultimo"] },
  { texto: "    bajar(a, 0)", fases: ["elige", "baja", "para"] },
  { texto: "    devolver menor", fases: ["devuelve"] },
];
const BAJAR = bajar("el hijo menor de i", "≤");

const CODIGO: Record<Codigo, readonly Linea[]> = {
  formulas: [
    { texto: "hijos de la posición i:" },
    { texto: "    2i + 1   y   2i + 2", fases: ["formula"] },
    { texto: "padre de la posición j:" },
    { texto: "    (j − 1) / 2   # redondeando abajo", fases: ["formula"] },
  ],
  regla: [
    { texto: "para cada i con hijos:" },
    { texto: "    para cada hijo h de i:" },
    { texto: "        si a[h] < a[i]: no es heap", fases: ["regla"] },
    { texto: "devolver a[0]   # el menor", fases: ["ver"] },
  ],
  buscar: [
    { texto: "para cada i en a:" },
    { texto: "    si a[i] = x: devolver i", fases: ["busca"] },
    { texto: "devolver nada" },
  ],
  push: [...PUSH, ...BAJAR, ...CIERRE_POP],
  pop: [...BAJAR, ...CIERRE_POP],
  maximo: [
    ...bajar("el hijo mayor de i", "≥"),
    { texto: "función subir(a, i):" },
    {
      texto: "    mientras i > 0 y a[i] > a[(i − 1) / 2]:",
      fases: ["compara"],
    },
    { texto: "        intercambiar a[i] y a[(i − 1) / 2]", fases: ["sube"] },
    { texto: "        i ← (i − 1) / 2", fases: ["sube"] },
  ],
  construir: [
    { texto: "función construir(a):" },
    {
      texto: "    para i desde longitud(a) / 2 − 1 hasta 0:",
      fases: ["empieza"],
    },
    { texto: "        bajar(a, i)", fases: ["toma"] },
    ...BAJAR,
  ],
  correr: [
    { texto: "función pop(a):   # la idea tentadora" },
    { texto: "    menor ← a[0]", fases: ["inicio"] },
    { texto: "    para i desde 1 hasta longitud(a) − 1:" },
    { texto: "        a[i − 1] ← a[i]", fases: ["corre"] },
    { texto: "    quitar el último valor de a", fases: ["corre"] },
    { texto: "    devolver menor" },
  ],
  malhijo: [...bajar("el hijo mayor de i   # el error", "≤"), ...CIERRE_POP],
  arriba: [
    { texto: "función construir(a):   # empieza mal" },
    { texto: "    para i desde 0 hasta longitud(a) / 2 − 1:", fases: ["toma"] },
    { texto: "        bajar(a, i)", fases: ["elige", "baja", "para"] },
  ],
  tiempo: [
    { texto: "al crear un temporizador:" },
    { texto: "    push(pendientes, vence)", fases: ["escribe"] },
    { texto: "bucle:" },
    { texto: "    dormir hasta ver(pendientes)", fases: ["fin"] },
    { texto: "    atender(pop(pendientes))", fases: ["devuelve"] },
  ],
};

const RETOS = [
  {
    id: "raiz",
    texto: "Haz que un valor suba hasta la raíz, con dos intercambios o más.",
  },
  {
    id: "orden",
    texto: "Saca cinco valores seguidos y mira en qué orden salen.",
  },
  {
    id: "maximo",
    texto: "Cambia a heap máximo y construye uno con 7 valores tuyos.",
  },
  { id: "romper", texto: "Activa el error y haz que un pop rompa la regla." },
] as const;

const MAXIMO = 15;

interface Geo {
  ancho: number;
  alto: number;
  r: number;
  nodo: (i: number) => { x: number; y: number };
  celda: (i: number) => Caja;
  salida: Caja;
  titulo: { x: number; y: number };
}

const nivelDe = (i: number) => Math.floor(Math.log2(i + 1));

function geometria(angosto: boolean, cupo: number): Geo {
  const niveles = nivelDe(Math.max(cupo - 1, 2)) + 1;
  const anchoArbol = angosto ? 340 : 436;
  const fila = angosto ? 62 : niveles > 3 ? 94 : 124;
  const r = angosto ? 18 : niveles > 3 ? 22 : 25;
  const y0 = angosto ? 42 : 48;
  const nodo = (i: number) => {
    const nivel = nivelDe(i);
    const tramo = anchoArbol / 2 ** nivel;
    return {
      x: tramo * (i - (2 ** nivel - 1)) + tramo / 2,
      y: y0 + nivel * fila,
    };
  };
  const altoArbol = y0 + (niveles - 1) * fila + r + 24;
  const dos = cupo > 7;
  const w = angosto ? (dos ? 42 : 46) : dos ? 38 : 42;
  const yCelda = angosto ? altoArbol + 72 : dos ? 118 : 150;
  const anchoCeldas = (dos ? 8 : cupo) * w;
  const x0 = angosto ? (340 - anchoCeldas) / 2 : 452 + (304 - anchoCeldas) / 2;
  const celda = (i: number): Caja => ({
    x: x0 + (i < 7 ? i : i - 7) * w + 2,
    y: yCelda + (i < 7 ? 0 : 92),
    w: w - 4,
    h: 50,
  });
  const fin = yCelda + (dos ? 92 : 0) + 50 + 38;
  return {
    ancho: angosto ? 340 : 760,
    alto: angosto ? fin : Math.max(altoArbol, fin),
    r,
    nodo,
    celda,
    salida: { x: 2, y: 8, w: 40, h: 40 },
    titulo: { x: x0 + 2, y: yCelda - 56 },
  };
}

function usarAngosto(raiz: () => HTMLElement | undefined) {
  const [angosto, setAngosto] = createSignal(false);
  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const medir = () => setAngosto(el.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  });
  return angosto;
}

const rango = (cupo: number) => Array.from({ length: cupo }, (_, k) => k);

export default function EscenaHeap(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  const nuevoHeap = (o: {
    valores?: readonly number[];
    sentido: Sentido;
    error: boolean;
  }) =>
    new Heap({
      valores:
        o.valores ??
        (o.sentido === "min" ? [3, 8, 5, 9, 10, 7] : [10, 8, 9, 3, 5, 7]),
      sentido: o.sentido,
      capacidad: MAXIMO,
      hijoEquivocado: o.error,
    });
  let heap = nuevoHeap({ sentido: "min", error: false });
  const apertura = () =>
    heap.paso(
      "inicio",
      "El heap es tuyo. Escribe un valor y haz push, saca con pop, o construye uno desde tu lista.",
      { codigo: "push" },
    );
  const inicial = (): readonly PasoHeap[] =>
    props.capitulo === "libre" ? [apertura()] : guionHeap(props.capitulo);

  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const [tocado, setTocado] = createSignal<number>();
  const [entrada, setEntrada] = createSignal("");
  const [listaTexto, setListaTexto] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [sentido, setSentido] = createSignal<Sentido>("min");
  const [conError, setConError] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let seguidos = 0;

  const r = usarRecorrido<PasoHeap>({
    raiz: () => raiz,
    inicial,
    libre,
    tiempo: 1200,
  });
  createEffect(() => r.i(), () => setTocado(undefined), { defer: true });

  const p = () => r.paso();
  const foto = () => p().foto;
  const n = () => foto().a.length;
  const cupo = createMemo(() =>
    libre ? MAXIMO : Math.max(...r.pasos().map((x) => x.foto.capacidad), 3),
  );
  const geo = createMemo(() => geometria(angosto(), cupo()));
  const enArbol = () => p().enArbol ?? n();

  const sel = () => (r.espera() ? undefined : (tocado() ?? p().sel));
  const marcadas = () => (r.espera() ? [] : (p().marcadas ?? []));
  const comparar = () => (r.espera() ? [] : (p().comparar ?? []));
  const rotas = () => (r.espera() ? [] : p().rotas);
  const revisadas = () => (r.espera() ? [] : (p().revisadas ?? []));
  const pregunta = () => (r.espera() && p().toca ? p() : undefined);
  const elegible = (i: number) => {
    const q = pregunta();
    return Boolean(q && i < n() && (q.elegibles ?? [i]).includes(i));
  };

  const fam = createMemo(() => {
    const i = sel();
    return i === undefined || i >= n() ? undefined : familia(i, n());
  });

  const notas = createMemo(() => {
    const f = fam();
    if (f)
      return [
        ...(f.padre === undefined
          ? []
          : [{ pos: f.padre, largo: "padre", corto: "padre" }]),
        ...(f.izquierdo === undefined
          ? []
          : [{ pos: f.izquierdo, largo: "hijo izq.", corto: "izq." }]),
        ...(f.derecho === undefined
          ? []
          : [{ pos: f.derecho, largo: "hijo der.", corto: "der." }]),
      ];
    return r.espera()
      ? []
      : (p().etiquetas ?? []).map((e) => ({
          pos: e.pos,
          largo: e.texto,
          corto: e.texto,
        }));
  });

  const tonoEn = (i: number): Tono => {
    if (r.espera()) return "normal";
    if (rotas().some(([a, b]) => a === i || b === i) && !marcadas().includes(i))
      return "rota";
    if (sel() === i || marcadas().includes(i)) return "foco";
    if (notas().some((x) => x.pos === i) || comparar().includes(i))
      return "par";
    return "normal";
  };

  const ids = createMemo(() => {
    const vistos = new Set<number>();
    for (const x of r.pasos())
      for (const c of [...x.foto.a, ...x.foto.fuera]) if (c) vistos.add(c.id);
    return [...vistos];
  });
  const lugarDe = createMemo(() => {
    const m = new Map<number, { pos: number; valor: number }>();
    foto().a.forEach((c, pos) => c && m.set(c.id, { pos, valor: c.valor }));
    return m;
  });
  const salida = createMemo(() => foto().fuera.at(-1));
  const valorDe = createMemo(() => {
    const m = new Map<number, number>();
    for (const x of r.pasos())
      for (const c of [...x.foto.a, ...x.foto.fuera])
        if (c) m.set(c.id, c.valor);
    return m;
  });
  const cajaNodo = (i: number): Caja & { redonda: boolean } => {
    const c = geo().nodo(i);
    const k = geo().r;
    return { x: c.x - k, y: c.y - k, w: 2 * k, h: 2 * k, redonda: true };
  };

  const tocar = (i: number) => {
    if (r.espera()) {
      if (elegible(i)) r.responder(i);
      return;
    }
    if (i < n()) setTocado(tocado() === i ? undefined : i);
  };
  const tocable = (i: number) => (r.espera() ? elegible(i) : i < n());

  const lineas = () => {
    const x = p();
    return CODIGO[x.codigo ?? "push"].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.fases?.includes(x.fase),
    }));
  };

  const lograr = (id: string) => {
    setLogrados((s) => (s.has(id) ? s : new Set([...s, id])));
  };
  const reiniciar = (valores?: readonly number[]) => {
    heap = nuevoHeap({
      sentido: sentido(),
      error: conError(),
      ...(valores ? { valores } : {}),
    });
    seguidos = 0;
    setAviso("");
    if (libre) r.poner([apertura()]);
    else r.poner(inicial());
  };
  const agregar = (pasos: readonly PasoHeap[]) => {
    r.agregar(pasos.map((x) => ({ ...x, codigo: x.codigo ?? "push" })));
  };
  const meter = () => {
    const v = leerValor(entrada());
    if (v === undefined) return void setAviso("Escribe un entero de 0 a 99.");
    if (heap.n >= MAXIMO)
      return void setAviso(
        `Este escenario admite ${MAXIMO} valores. Saca alguno.`,
      );
    setAviso("");
    setEntrada("");
    seguidos = 0;
    const pasos = heap.push(v);
    agregar(pasos);
    if (
      pasos.filter((x) => x.fase === "sube").length >= 2 &&
      heap.a[0]?.valor === v
    )
      lograr("raiz");
  };
  const sacar = () => {
    setAviso("");
    const habia = heap.n;
    agregar(heap.pop());
    if (habia) seguidos++;
    if (seguidos >= 5) lograr("orden");
    if (conError() && heap.rotas().length) lograr("romper");
  };
  const construir = () => {
    const valores = leerLista(listaTexto(), MAXIMO);
    if (!valores)
      return void setAviso(
        `Escribe de 1 a ${MAXIMO} enteros de 0 a 99, separados por espacios.`,
      );
    heap = nuevoHeap({ valores, sentido: sentido(), error: conError() });
    seguidos = 0;
    setAviso("");
    const inicio = heap.paso("inicio", `Tu lista, tal como la escribiste.`, {
      rotas: [],
      codigo: "construir",
    });
    const pasos = heap
      .construir()
      .map((x) => ({ ...x, codigo: "construir" as const }));
    r.poner([inicio]);
    flush();
    r.agregar(pasos);
    if (sentido() === "max" && valores.length >= 7) lograr("maximo");
  };

  const operacion = () => {
    const c = p().rotas.length;
    return c === 1 ? "1 par rompe la regla" : `${c} pares rompen la regla`;
  };
  const regla = () =>
    foto().sentido === "min"
      ? "Cada padre ≤ sus hijos"
      : "Cada padre ≥ sus hijos";

  const rotulo = () =>
    `Heap de ${n()} valores, ${foto().sentido === "min" ? "mínimo" : "máximo"}. Array: ${foto()
      .a.map((c) => c?.valor ?? "vacío")
      .join(", ")}.${rotas().length ? ` ${operacion()}.` : ""}`;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show
        when={p().tablero}
        fallback={
          <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
            <Cuenta
              nombre="Posición"
              valor={sel() === undefined ? "Toca un nodo" : String(sel())}
              activa={sel() !== undefined}
            />
            <Cuenta
              nombre="Padre"
              valor={fam()?.cuentaPadre ?? "(i − 1) / 2"}
            />
            <Cuenta
              nombre="Hijo izquierdo"
              valor={fam()?.cuentaIzquierdo ?? "2i + 1"}
            />
            <Cuenta
              nombre="Hijo derecho"
              valor={fam()?.cuentaDerecho ?? "2i + 2"}
            />
          </div>
        }
      >
        {(t) => (
          <div class="grid grid-cols-2 gap-1.5 sm:auto-cols-fr sm:grid-flow-col sm:gap-2">
            <For each={t()}>
              {(d) => (
                <Cuenta nombre={d.nombre} valor={d.valor} activa={d.activa} />
              )}
            </For>
          </div>
        )}
      </Show>

      <svg
        role="group"
        aria-label={rotulo()}
        viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
        class="h-auto w-full text-foreground"
      >
        <Rotulo {...geo().titulo} texto="El array" />
        <Show when={salida()}>
          <text
            x={geo().salida.x + geo().salida.w + 8}
            y={geo().salida.y + 25}
            class="fill-muted-foreground text-[13px]"
          >
            salió
          </text>
        </Show>

        <For each={rango(MAXIMO).slice(1)}>
          {(c) => {
            const a = () => geo().nodo(padre(c));
            const b = () => geo().nodo(c);
            const visible = () => c < n() && c < enArbol();
            const rota = () => rotas().some(([, h]) => h === c);
            const ok = () => revisadas().includes(c);
            const activa = () => {
              const s = sel();
              return (
                (s !== undefined && (s === c || s === padre(c)) && c < n()) ||
                (comparar().includes(c) && comparar().includes(padre(c)))
              );
            };
            return (
              <Show when={visible()}>
                <g class="pointer-events-none">
                  <line
                    x1={a().x}
                    y1={a().y}
                    x2={b().x}
                    y2={b().y}
                    stroke-width={activa() || rota() ? 2.5 : 1.5}
                    stroke-dasharray={rota() ? "6 4" : undefined}
                    class={[
                      "transition-colors duration-200",
                      rota()
                        ? "stroke-destructive"
                        : activa()
                          ? "stroke-foreground"
                          : "stroke-border",
                    ]}
                  />
                  <Show when={rota() || ok()}>
                    <Nota
                      x={(a().x + b().x) / 2}
                      y={(a().y + b().y) / 2 + 4}
                      texto={
                        rota() ? "✕" : foto().sentido === "min" ? "≤" : "≥"
                      }
                      alerta={rota()}
                    />
                  </Show>
                </g>
              </Show>
            );
          }}
        </For>

        <For each={rango(cupo())}>
          {(i) => (
            <>
              <Hueco
                caja={() => cajaNodo(i)}
                i={i}
                bajo={13}
                etiqueta={() =>
                  `Nodo en la posición ${i}, valor ${foto().a[i]?.valor ?? "vacío"}`
                }
                libre={() => i >= n() || foto().a[i] === null || i >= enArbol()}
                visible={() =>
                  i < foto().capacidad && (p().enArbol === undefined || i < n())
                }
                tocable={() => tocable(i)}
                enfocable={() => true}
                tocar={() => tocar(i)}
              />
              <Hueco
                caja={() => geo().celda(i)}
                i={i}
                bajo={15}
                etiqueta={() =>
                  `Celda ${i}, valor ${foto().a[i]?.valor ?? "vacía"}`
                }
                libre={() => i >= n() || foto().a[i] === null}
                visible={() => i < foto().capacidad}
                tocable={() => tocable(i)}
                enfocable={() => Boolean(r.espera())}
                tocar={() => tocar(i)}
              />
            </>
          )}
        </For>

        <For each={ids()}>
          {(id) => {
            const pos = () => lugarDe().get(id)?.pos;
            const fuera = () => salida()?.id === id;
            const enNodo = () => {
              const i = pos();
              if (fuera()) return { ...geo().salida, redonda: true };
              if (i === undefined || i >= enArbol()) return undefined;
              return cajaNodo(i);
            };
            const enCelda = () => {
              const i = pos();
              return i === undefined ? undefined : geo().celda(i);
            };
            const texto = () => String(valorDe().get(id) ?? "");
            const tono = () => {
              const i = pos();
              return i === undefined ? ("normal" as const) : tonoEn(i);
            };
            const puede = () => {
              const i = pos();
              return i !== undefined && elegible(i);
            };
            return (
              <>
                <Ficha
                  lugar={enNodo}
                  nace={() => {
                    const i = pos();
                    const c = i === undefined ? undefined : geo().celda(i);
                    return p().enArbol !== undefined && c
                      ? { x: c.x + c.w / 2, y: c.y + c.h / 2 }
                      : { x: geo().ancho / 4, y: 0 };
                  }}
                  texto={texto}
                  tono={tono}
                  elegible={puede}
                />
                <Ficha
                  lugar={enCelda}
                  nace={() => {
                    const i = pos();
                    const c = geo().celda(i ?? 0);
                    return { x: c.x + c.w / 2, y: c.y - 24 };
                  }}
                  texto={texto}
                  tono={tono}
                  elegible={puede}
                />
              </>
            );
          }}
        </For>

        <Show when={sel() !== undefined}>
          <For each={notas()}>
            {(x) => (
              <path
                d={arco(geo().celda(sel()!), geo().celda(x.pos))}
                fill="none"
                stroke-width="1.5"
                class="pointer-events-none stroke-foreground/70"
              />
            )}
          </For>
        </Show>

        <For each={notas()}>
          {(x) => (
            <>
              <Nota
                x={geo().nodo(x.pos).x}
                y={geo().nodo(x.pos).y - geo().r - 6}
                texto={x.largo}
                alerta={p().mal}
              />
              <Nota
                x={geo().celda(x.pos).x + geo().celda(x.pos).w / 2}
                y={geo().celda(x.pos).y - 6}
                texto={x.corto}
                alerta={p().mal}
              />
            </>
          )}
        </For>
      </svg>

      <p class="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 type-caption text-muted-foreground">
        <span>{regla()}</span>
        <span class="font-mono">
          {n()} de {foto().capacidad} celdas
        </span>
        <span class="font-mono">intercambios {foto().intercambios}</span>
        <Show when={foto().copias > 0}>
          <span class="font-mono">copias {foto().copias}</span>
        </Show>
        <Show when={foto().fuera.length > 1}>
          <span class="font-mono">
            salieron{" "}
            {foto()
              .fuera.map((c) => c.valor)
              .join(", ")}
          </span>
        </Show>
        <Show when={rotas().length}>
          <span class="font-semibold text-destructive">✕ {operacion()}</span>
        </Show>
      </p>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              meter();
            }}
          >
            <label class="flex w-24 flex-col gap-1 type-caption">
              Valor
              <input
                class={CAMPO}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                maxlength={2}
                inputmode="numeric"
                autocomplete="off"
                placeholder="4"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              push
            </button>
            <button type="button" class={BOTON} onClick={sacar}>
              pop
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => agregar(heap.ver())}
            >
              ver
            </button>
          </form>
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              construir();
            }}
          >
            <label class="flex min-w-48 flex-1 flex-col gap-1 type-caption">
              Tu lista, hasta {MAXIMO} valores
              <input
                class={CAMPO}
                value={listaTexto()}
                onInput={(e) => setListaTexto(e.currentTarget.value)}
                autocomplete="off"
                placeholder="9 7 8 5 6 2 3"
              />
            </label>
            <button type="submit" class={BOTON}>
              Construir
            </button>
          </form>
          <Show when={aviso()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {aviso()}
            </p>
          </Show>
          <div class="flex flex-wrap items-center gap-2 type-caption">
            <For each={["min", "max"] as const}>
              {(s) => (
                <button
                  type="button"
                  aria-pressed={sentido() === s ? "true" : "false"}
                  class={sentido() === s ? PRINCIPAL : BOTON}
                  onClick={() => {
                    setSentido(s);
                    flush();
                    reiniciar();
                  }}
                >
                  Heap {s === "min" ? "mínimo" : "máximo"}
                </button>
              )}
            </For>
            <label class="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={conError()}
                onChange={(e) => {
                  setConError(e.currentTarget.checked);
                  flush();
                  reiniciar();
                }}
              />
              Bajar con el hijo equivocado (el error)
            </label>
          </div>
          <Retos retos={RETOS} logrados={logrados()} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={() => reiniciar()} />
      </Lateral>
    </div>
  );
}
