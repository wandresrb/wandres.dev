/** @jsxImportSource @solidjs/web */
import { For, Show, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  EscenaCola as Cola,
  guionCaso,
  guionCola,
  guionLimite,
  leerValor,
  type Caso,
  type CapituloCola,
  type Estructura,
  type FaseCola,
  type FotoCola,
  type NodoFoto,
  type PasoCola,
  type Pieza,
  type Representacion,
} from "@lib/study/escenas/pilas-y-colas";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import {
  CAMPO,
  Cinta,
  Estacion,
  Ficha,
  Marca,
  Pozo,
  Rotulo,
  bandeja,
  type Lugar,
} from "./piezas-pila-cola";

export type Capitulo = CapituloCola | "caso" | "limite" | "libre";

type Linea = { texto: string; fases?: readonly FaseCola[] };

const CODIGO_ARRAY: readonly Linea[] = [
  { texto: "función encolar(c, x):" },
  { texto: "    agregar x al final de c.datos", fases: ["entra"] },
  { texto: "función desencolar(c):" },
  { texto: "    si c está vacía: devolver nada", fases: ["vacia"] },
  { texto: "    x ← c.datos[0]", fases: ["sale"] },
  { texto: "    para i desde 1 hasta c.longitud − 1:" },
  { texto: "        c.datos[i − 1] ← c.datos[i]", fases: ["corre"] },
  { texto: "    devolver x" },
];

const CODIGO_PILAS: readonly Linea[] = [
  { texto: "función encolar(c, x):" },
  { texto: "    push(c.entrada, x)", fases: ["entra"] },
  { texto: "función desencolar(c):" },
  { texto: "    si c.salida está vacía:" },
  { texto: "        mientras c.entrada tenga valores:" },
  { texto: "            push(c.salida, pop(c.entrada))", fases: ["vuelca"] },
  { texto: "    devolver pop(c.salida)", fases: ["sale", "vacia"] },
];

const CODIGO_LISTA: readonly Linea[] = [
  { texto: "función encolar(c, x):" },
  { texto: "    n ← nodo nuevo con x", fases: ["entra"] },
  { texto: "    si c.cola = nada: c.cabeza ← n" },
  { texto: "    si no: c.cola.siguiente ← n" },
  { texto: "    c.cola ← n", fases: ["entra"] },
  { texto: "función desencolar(c):" },
  { texto: "    x ← c.cabeza.valor", fases: ["sale"] },
  { texto: "    c.cabeza ← c.cabeza.siguiente", fases: ["sale"] },
  { texto: "    si c.cabeza = nada: c.cola ← nada" },
  { texto: "    devolver x" },
];

const CODIGO_LIMITE: readonly Linea[] = [
  { texto: "función encolar(c, x):" },
  { texto: "    si c.longitud = c.limite:", fases: ["rechaza"] },
  { texto: "        rechazar x", fases: ["rechaza"] },
  { texto: "    si no hay memoria: fallar", fases: ["agotada"] },
  { texto: "    agregar x al final de c.datos", fases: ["entra"] },
  { texto: "función atender(c):" },
  { texto: "    desencolar(c)", fases: ["sale", "corre"] },
];

const CODIGO_META: readonly Linea[] = [
  { texto: "meter(x)      # las dos reciben igual", fases: ["entra"] },
  { texto: "x ← sacar()   # cada una entrega su regla", fases: ["sale"] },
];

const CODIGO_CASO: Readonly<Record<Estructura, readonly Linea[]>> = {
  pila: [
    { texto: "al llegar x: push(p, x)", fases: ["entra"] },
    { texto: "al sacar: pop(p)  # el último que entró", fases: ["sale"] },
  ],
  cola: [
    { texto: "al llegar x: encolar(c, x)", fases: ["entra"] },
    { texto: "al sacar: desencolar(c)  # el primero", fases: ["sale"] },
  ],
};

const CASOS: readonly { id: Caso; nombre: string }[] = [
  { id: "deshacer", nombre: "Deshacer" },
  { id: "turnos", nombre: "Atender turnos" },
  { id: "parentesis", nombre: "Comprobar paréntesis" },
];

const RETOS_CASO = [
  { id: "deshacer", texto: "Deshacer con la estructura que le sirve." },
  { id: "turnos", texto: "Atender turnos con la que le sirve." },
  { id: "parentesis", texto: "Comprobar paréntesis con la que le sirve." },
] as const;

const RETOS_LIBRE = [
  { id: "corre", texto: "En el array, saca con 4 valores dentro." },
  { id: "vuelca", texto: "En dos pilas, provoca un vuelco." },
  { id: "lista", texto: "En la lista, saca y mira el contador en 0." },
  { id: "perdido", texto: "Activa el error y pierde un valor." },
] as const;

const REPS: readonly { id: Representacion; nombre: string }[] = [
  { id: "array", nombre: "Array" },
  { id: "dos-pilas", nombre: "Dos pilas" },
  { id: "lista", nombre: "Lista enlazada" },
];

interface Fila {
  x: number;
  y: number;
  celda: number;
  alto: number;
  n: number;
  limite?: number;
  alerta?: boolean;
}

interface Plano {
  alto: number;
  lugares: Map<number, { pieza: Pieza; lugar: Lugar; tenue?: boolean }>;
  pozos: { x: number; y: number; w: number; h: number; nombre: string }[];
  filas: Fila[];
  rotulos: { x: number; y: number; texto: string }[];
  nacimiento: { x: number; y: number };
}

const CELDA_PLATO = 42;

function enFila(plano: Plano, piezas: readonly (Pieza | null)[], f: Fila) {
  piezas.forEach((pieza, k) => {
    if (!pieza) return;
    plano.lugares.set(pieza.id, {
      pieza,
      lugar: {
        x: f.x + k * f.celda + 3,
        y: f.y + 3,
        w: f.celda - 6,
        h: f.alto - 6,
        demora: k * 0.07,
      },
    });
  });
}

function enPozo(
  plano: Plano,
  piezas: readonly Pieza[],
  p: { x: number; y: number; w: number; h: number },
  alto = CELDA_PLATO,
) {
  piezas.forEach((pieza, k) => {
    plano.lugares.set(pieza.id, {
      pieza,
      lugar: {
        x: p.x + 8,
        y: p.y + p.h - (k + 1) * alto - 2,
        w: p.w - 16,
        h: alto - 4,
      },
    });
  });
}

function enBandeja(
  plano: Plano,
  piezas: readonly Pieza[],
  x: number,
  y: number,
  ficha: number,
  porFila: number,
) {
  piezas.slice(-porFila * 2).forEach((pieza, k) => {
    const lugar = bandeja({ x, y, ficha, alto: 44, porFila }, k);
    if (!plano.lugares.has(pieza.id))
      plano.lugares.set(pieza.id, { pieza, lugar });
  });
}

function planoDe(paso: PasoCola, angosto: boolean, huecos: number): Plano {
  const A = angosto ? 340 : 760;
  const plano: Plano = {
    alto: 0,
    lugares: new Map(),
    pozos: [],
    filas: [],
    rotulos: [],
    nacimiento: { x: A - 70, y: 0 },
  };
  const f = paso.foto;
  if (f.tipo === "array") {
    const n = Math.max(5, huecos);
    const celda = Math.min(92, (A - 8) / n);
    const fila: Fila = {
      x: 4,
      y: 30,
      celda,
      alto: 66,
      n,
      ...(f.limite === undefined ? {} : { limite: f.limite }),
      ...(paso.fase === "agotada" ? { alerta: true } : {}),
    };
    plano.filas.push(fila);
    plano.rotulos.push(
      { x: 6, y: 18, texto: "El array" },
      { x: 6, y: 146, texto: "Salieron" },
    );
    plano.nacimiento = { x: A - celda, y: -40 };
    enFila(plano, f.celdas, fila);
    enBandeja(plano, paso.salieron, 4, 156, 56, Math.floor((A - 4) / 62));
    plano.alto = 262;
    return plano;
  }
  if (f.tipo === "dos-pilas") {
    const h = huecos * CELDA_PLATO + 6;
    const w = angosto ? 150 : 180;
    const entrada = { x: 8, y: 8, w, h, nombre: "entrada" };
    const salida = { x: w + (angosto ? 26 : 64), y: 8, w, h, nombre: "salida" };
    plano.pozos.push(entrada, salida);
    plano.nacimiento = { x: 16, y: -44 };
    enPozo(plano, f.entrada, entrada);
    enPozo(plano, f.salida, salida);
    if (angosto) {
      plano.rotulos.push({ x: 8, y: h + 58, texto: "Salieron" });
      enBandeja(plano, paso.salieron, 8, h + 68, 56, 5);
      plano.alto = h + 124;
    } else {
      plano.rotulos.push({ x: 500, y: 22, texto: "Salieron" });
      enBandeja(plano, paso.salieron, 500, 34, 56, 4);
      plano.alto = h + 40;
    }
    return plano;
  }
  if (f.tipo === "ambas") {
    const h = 4 * CELDA_PLATO + 6;
    const pozo = { x: 8, y: 8, w: angosto ? 120 : 150, h, nombre: "pila" };
    plano.pozos.push(pozo);
    enPozo(plano, f.pila, pozo);
    const sx = pozo.x + pozo.w + 18;
    plano.rotulos.push({ x: sx, y: h - 46, texto: "Salió de la pila" });
    enBandeja(plano, f.salenPila, sx, h - 36, angosto ? 40 : 44, 4);
    const fx = angosto ? 4 : 400;
    const fy = angosto ? h + 66 : 30;
    const fila: Fila = {
      x: fx,
      y: fy,
      celda: angosto ? 60 : 84,
      alto: 60,
      n: 4,
    };
    plano.filas.push(fila);
    plano.rotulos.push(
      { x: fx + 2, y: fy - 12, texto: "cola: sale por la izquierda" },
      { x: fx + 2, y: fy + 100, texto: "Salió de la cola" },
    );
    enFila(plano, f.cola, fila);
    enBandeja(plano, paso.salieron, fx, fy + 110, angosto ? 40 : 44, 4);
    plano.nacimiento = { x: fx + 120, y: fy - 40 };
    plano.alto = angosto ? fy + 170 : h + 40;
    return plano;
  }
  if (f.tipo === "caso") {
    const ficha = angosto ? 58 : 66;
    if (f.estructura === "pila") {
      const h = 4 * CELDA_PLATO + 6;
      const pozo = { x: 8, y: 8, w: angosto ? 130 : 180, h, nombre: "pila" };
      plano.pozos.push(pozo);
      enPozo(plano, f.piezas, pozo);
      const sx = pozo.x + pozo.w + 18;
      plano.rotulos.push({ x: sx, y: 22, texto: "Salieron" });
      enBandeja(plano, paso.salieron, sx, 34, ficha, angosto ? 2 : 4);
      plano.nacimiento = { x: 16, y: -44 };
      plano.alto = h + 40;
      return plano;
    }
    const celda = angosto ? 66 : 100;
    const fila: Fila = { x: 4, y: 30, celda, alto: 64, n: 5 };
    if (angosto) fila.n = 5;
    plano.filas.push(fila);
    plano.rotulos.push(
      { x: 6, y: 18, texto: "cola: sale por la izquierda" },
      { x: 6, y: 136, texto: "Salieron" },
    );
    enFila(plano, f.piezas, fila);
    enBandeja(plano, paso.salieron, 4, 146, ficha, angosto ? 4 : 6);
    plano.nacimiento = { x: A - celda, y: -40 };
    plano.alto = 202;
    return plano;
  }
  const columnas = 4;
  const pasoX = angosto ? 84 : 186;
  const w = angosto ? 66 : 112;
  const h = angosto ? 50 : 58;
  const orden = [5, 2, 7, 0, 3, 6, 1, 4];
  const sitio = (hueco: number) => {
    const g = orden[hueco % orden.length]!;
    return {
      x: 6 + (g % columnas) * pasoX,
      y: 34 + Math.floor(g / columnas) * 122,
      w,
      h,
    };
  };
  for (const n of f.nodos)
    plano.lugares.set(n.pieza.id, {
      pieza: n.pieza,
      lugar: { ...sitio(n.hueco), tenue: n.muerto === true },
    });
  plano.rotulos.push({
    x: 6,
    y: 16,
    texto: "La memoria: cada nodo vive donde cupo y no se mueve",
  });
  enBandeja(plano, paso.salieron, 6, 276, 56, Math.floor((A - 6) / 62));
  plano.rotulos.push({ x: 6, y: 268, texto: "Salieron" });
  plano.nacimiento = { x: A / 2, y: -40 };
  plano.alto = 330;
  return plano;
}

function Enlace(props: { de: Lugar; a: Lugar; alerta: boolean }) {
  const puntos = () => {
    const ax = props.de.x + props.de.w / 2;
    const ay = props.de.y + props.de.h / 2;
    const bx = props.a.x + props.a.w / 2;
    const by = props.a.y + props.a.h / 2;
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / d;
    const uy = (by - ay) / d;
    const borde = (l: Lugar) =>
      Math.min(
        Math.abs(ux) > 0.01 ? l.w / 2 / Math.abs(ux) : Infinity,
        Math.abs(uy) > 0.01 ? l.h / 2 / Math.abs(uy) : Infinity,
      );
    const m = borde(props.de);
    const n = borde(props.a) + 3;
    return {
      x1: ax + ux * m,
      y1: ay + uy * m,
      x2: bx - ux * n,
      y2: by - uy * n,
      ux,
      uy,
    };
  };
  const punta = () => {
    const p = puntos();
    const bx = p.x2 - p.ux * 10;
    const by = p.y2 - p.uy * 10;
    return `${p.x2},${p.y2} ${bx - p.uy * 5},${by + p.ux * 5} ${bx + p.uy * 5},${by - p.ux * 5}`;
  };
  return (
    <g class={props.alerta ? "text-destructive" : "text-foreground"}>
      <line
        x1={puntos().x1}
        y1={puntos().y1}
        x2={puntos().x2}
        y2={puntos().y2}
        stroke="currentColor"
        stroke-width="2"
      />
      <polygon points={punta()} class="fill-current" />
    </g>
  );
}

function FilaCeldas(props: { fila: Fila }) {
  const f = () => props.fila;
  return (
    <g>
      <For each={Array.from({ length: f().n }, (_, k) => k)}>
        {(k) => (
          <g>
            <rect
              x={f().x + k * f().celda + 1}
              y={f().y}
              width={f().celda - 2}
              height={f().alto}
              rx="9"
              stroke-width="1.5"
              stroke-dasharray="4 4"
              class={
                f().alerta
                  ? "fill-destructive/10 stroke-destructive"
                  : "fill-none stroke-border"
              }
            />
            <text
              x={f().x + (k + 0.5) * f().celda}
              y={f().y + f().alto + 16}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k}
            </text>
          </g>
        )}
      </For>
      <Show when={f().limite}>
        {(l) => (
          <g class="text-foreground">
            <line
              x1={f().x + l() * f().celda}
              x2={f().x + l() * f().celda}
              y1={f().y - 8}
              y2={f().y + f().alto + 8}
              stroke="currentColor"
              stroke-width="2.5"
            />
            <text
              x={f().x + l() * f().celda + 6}
              y={f().y - 8}
              class="fill-current text-[13px]"
            >
              límite
            </text>
          </g>
        )}
      </Show>
    </g>
  );
}

const nombres = (ps: readonly { valor: string | number }[]) =>
  ps.map((p) => p.valor).join(", ") || "·";

const describir = (f: FotoCola) => {
  if (f.tipo === "array")
    return `Array con ${nombres(f.celdas.flatMap((c) => (c ? [c] : [])))}.`;
  if (f.tipo === "dos-pilas")
    return `Pila entrada: ${nombres(f.entrada)}. Pila salida: ${nombres(f.salida)}.`;
  if (f.tipo === "lista")
    return `Lista con ${nombres(f.nodos.filter((n) => !n.muerto).map((n) => n.pieza))}.`;
  if (f.tipo === "ambas")
    return `Pila: ${nombres(f.pila)}. Cola: ${nombres(f.cola)}.`;
  return `${f.estructura === "pila" ? "Pila" : "Cola"}: ${nombres(f.piezas)}.`;
};

export default function EscenaCola(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  const libre = c === "libre";
  const nuevaCola = (rep: Representacion, olvida: boolean) =>
    new Cola(rep, rep === "lista" ? { olvidaCola: olvida } : {});
  let cola = nuevaCola("array", false);

  const primero = (caso: Caso, e: Estructura): PasoCola => ({
    ...guionCaso(caso, e).pasos[0]!,
    texto: `${CASOS.find((k) => k.id === caso)!.nombre}: ¿con una pila o con una cola? Elige abajo y mira qué pasa.`,
  });
  const inicial = (): PasoCola[] => {
    if (c === "libre")
      return [
        cola.paso(
          "inicio",
          "La cola es tuya. Elige sobre qué guardarla, mete valores y saca, y compara lo que cuesta cada una.",
        ),
      ];
    if (c === "caso") return [primero("deshacer", "pila")];
    if (c === "limite") return guionLimite(undefined);
    return guionCola(c);
  };

  let raiz: HTMLDivElement | undefined;
  const [angosto, setAngosto] = createSignal(false);
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [rep, setRep] = createSignal<Representacion>("array");
  const [olvida, setOlvida] = createSignal(false);
  const [limite, setLimite] = createSignal<number | undefined>();
  const [caso, setCaso] = createSignal<Caso>("deshacer");
  const [elegida, setElegida] = createSignal<Estructura | undefined>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const r = usarRecorrido<PasoCola>({
    raiz: () => raiz,
    inicial,
    libre,
    tiempo: 1050,
  });
  const visto = createMemo(() =>
    r.espera() && r.paso().ocultar ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const toca = () => (r.espera() ? r.paso().toca : undefined);

  const huecos = createMemo(() => {
    let mayor = libre ? 8 : c === "limite" ? 6 : 4;
    for (const p of r.pasos()) {
      const f = p.foto;
      if (f.tipo === "array") mayor = Math.max(mayor, f.celdas.length);
      if (f.tipo === "dos-pilas")
        mayor = Math.max(mayor, f.entrada.length, f.salida.length);
    }
    return mayor;
  });
  const plano = createMemo(() => planoDe(visto(), angosto(), huecos()));

  const ids = createMemo(() => {
    const todos = new Set<number>();
    const anotar = (ps: readonly (Pieza | null)[]) => {
      for (const x of ps) if (x) todos.add(x.id);
    };
    for (const p of r.pasos()) {
      anotar(p.salieron);
      const f = p.foto;
      if (f.tipo === "array") anotar(f.celdas);
      else if (f.tipo === "dos-pilas") {
        anotar(f.entrada);
        anotar(f.salida);
      } else if (f.tipo === "ambas") {
        anotar(f.pila);
        anotar(f.cola);
        anotar(f.salenPila);
      } else if (f.tipo === "caso") anotar(f.piezas);
      else anotar(f.nodos.map((n) => n.pieza));
    }
    return [...todos];
  });

  const lista = () => {
    const f = visto().foto;
    return f.tipo === "lista" ? f : undefined;
  };
  const nodoEn = (hueco: number | null | undefined): NodoFoto | undefined =>
    hueco === null || hueco === undefined
      ? undefined
      : lista()?.nodos.find((n) => n.hueco === hueco);
  const lugarDe = (n: NodoFoto) => plano().lugares.get(n.pieza.id)?.lugar;
  const marcaArriba = (hueco: number | null | undefined) => {
    const n = nodoEn(hueco);
    const l = n && lugarDe(n);
    return l ? { x: l.x + l.w / 2 - 29, y: l.y - 27 } : undefined;
  };
  const marcaAbajo = (hueco: number | null | undefined) => {
    const n = nodoEn(hueco);
    const l = n && lugarDe(n);
    return l ? { x: l.x + l.w / 2 - 22, y: l.y + l.h + 7 } : undefined;
  };

  const lineas = () => {
    const p = visto();
    const f = p.foto;
    const base =
      c === "limite"
        ? CODIGO_LIMITE
        : f.tipo === "ambas"
          ? CODIGO_META
          : f.tipo === "caso"
            ? CODIGO_CASO[f.estructura]
            : f.tipo === "dos-pilas"
              ? CODIGO_PILAS
              : f.tipo === "lista"
                ? CODIGO_LISTA
                : CODIGO_ARRAY;
    return base.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.fases?.includes(p.fase),
    }));
  };

  const lograr = (id: string) => {
    if (!logrados().has(id)) setLogrados(new Set([...logrados(), id]));
  };

  const operarLibre = (nuevos: PasoCola[]) => {
    r.agregar(nuevos);
    const fin = nuevos.at(-1)!;
    if (nuevos.some((p) => p.fase === "corre" && (p.suma?.at(-1) ?? 0) >= 3))
      lograr("corre");
    if (nuevos.some((p) => p.fase === "vuelca")) lograr("vuelca");
    if (rep() === "lista" && fin.fase === "sale" && fin.movimientos === 0)
      lograr("lista");
    if (nuevos.some((p) => p.perdido)) lograr("perdido");
  };
  const meter = () => {
    const valor = leerValor(entrada());
    if (valor === undefined)
      return void setAviso(
        "Escribe un entero de hasta 3 cifras o una palabra corta.",
      );
    if (cola.lleno) return void setAviso("Este escenario admite 8 valores.");
    setAviso("");
    setEntrada("");
    operarLibre(cola.encolar(valor));
  };
  const cambiar = (nueva: Representacion, error = olvida()) => {
    setRep(nueva);
    setOlvida(error);
    setAviso("");
    cola = nuevaCola(nueva, error);
    r.poner(inicial());
  };

  const probarCaso = (e: Estructura) => {
    const g = guionCaso(caso(), e);
    setElegida(e);
    if (g.correcta) lograr(caso());
    r.poner(g.pasos.slice(0, 1));
    r.agregar(g.pasos.slice(1));
  };
  const elegirCaso = (k: Caso) => {
    setCaso(k);
    setElegida(undefined);
    r.poner([primero(k, "pila")]);
  };
  const elegirLimite = (l: number | undefined) => {
    setLimite(l);
    r.poner(guionLimite(l));
  };
  const reiniciar = () => {
    if (libre) return cambiar(rep());
    if (c === "caso") return elegirCaso(caso());
    if (c === "limite") return elegirLimite(limite());
    r.poner(inicial());
  };

  onSettled(() => {
    if (!raiz) return;
    const medir = () => setAngosto(raiz!.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(raiz);
    return () => observador.disconnect();
  });

  const estaciones = () => {
    const p = visto();
    const f = p.foto;
    if (f.tipo === "array") {
      const usadas = f.celdas.filter(Boolean).length;
      return c === "limite"
        ? [
            { nombre: "en espera", valor: String(usadas) },
            {
              nombre: "atendidos",
              valor: String(p.salieron.length),
              activa: p.fase === "corre",
            },
            {
              nombre: "rechazados",
              valor: String(p.rechazados ?? 0),
              activa: p.fase === "rechaza",
            },
            {
              nombre: "memoria",
              valor: p.fase === "agotada" ? "agotada" : `${6 - usadas} libres`,
              alerta: p.fase === "agotada",
            },
          ]
        : [
            { nombre: "valores", valor: String(usadas) },
            {
              nombre: "movimientos",
              valor: String(p.movimientos),
              activa: p.fase === "corre",
            },
          ];
    }
    if (f.tipo === "dos-pilas")
      return [
        { nombre: "operaciones", valor: String(p.operaciones) },
        {
          nombre: "paradas de los valores",
          valor: String(p.movimientos),
          activa: p.fase === "vuelca",
        },
        {
          nombre: "por operación",
          valor: p.operaciones
            ? (p.movimientos / p.operaciones).toLocaleString("es", {
                maximumFractionDigits: 1,
              })
            : "·",
        },
      ];
    if (f.tipo === "lista")
      return [
        {
          nombre: "cabeza",
          valor: String(nodoEn(f.cabeza)?.pieza.valor ?? "nada"),
        },
        {
          nombre: "cola",
          valor: String(nodoEn(f.cola)?.pieza.valor ?? "nada"),
        },
        { nombre: "valores movidos", valor: String(p.movimientos) },
      ];
    if (f.tipo === "ambas")
      return [
        { nombre: "salió de la pila", valor: nombres(f.salenPila) },
        {
          nombre: "salió de la cola",
          valor: nombres(p.salieron),
          activa: true,
        },
      ];
    return [
      {
        nombre: "estructura",
        valor: elegida() === undefined ? "sin elegir" : f.estructura,
      },
      {
        nombre: "resultado",
        valor:
          p.acierto === undefined
            ? "·"
            : p.acierto
              ? "Le sirve"
              : "No le sirve",
        activa: p.acierto === true,
        alerta: p.acierto === false,
      },
    ];
  };
  const columnas = () =>
    estaciones().length === 4
      ? "grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2"
      : estaciones().length === 3
        ? "grid grid-cols-3 gap-1.5 sm:gap-2"
        : "grid grid-cols-2 gap-1.5 sm:gap-2";

  const suma = () => {
    const s = visto().suma;
    if (!s?.length) return undefined;
    return `${s.join(" + ")} = ${s.reduce((a, b) => a + b, 0)}`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class={columnas()}>
        <For each={estaciones()}>{(e) => <Estacion {...e} />}</For>
      </div>

      <Show when={visto().documento !== undefined}>
        <div class="escena-estacion flex min-h-16 flex-col gap-0.5 rounded-2xl px-4 py-2">
          <span class="type-caption text-muted-foreground">Tu documento</span>
          <span class="font-serif text-lg">
            {visto().documento || "(vacío)"}
          </span>
        </div>
      </Show>

      <Cinta
        titulo="Lo que va pasando, en orden"
        fichas={visto().cinta}
        cursor={r.espera() ? undefined : visto().cursor}
        mal={undefined}
      />

      <svg
        role="group"
        aria-label={describir(visto().foto)}
        viewBox={`0 0 ${angosto() ? 340 : 760} ${plano().alto}`}
        class="h-auto w-full text-foreground"
      >
        <For each={plano().pozos}>{(p) => <Pozo {...p} />}</For>
        <For each={plano().rotulos}>{(t) => <Rotulo {...t} />}</For>
        <For each={plano().filas}>{(f) => <FilaCeldas fila={f} />}</For>

        <Show when={lista()}>
          {(f) => (
            <For each={f().nodos.filter((n) => n.sig !== null)}>
              {(n) => {
                const a = () => nodoEn(n.sig);
                return (
                  <Show when={a() && lugarDe(a()!) && lugarDe(n)}>
                    <Enlace
                      de={lugarDe(n)!}
                      a={lugarDe(a()!)!}
                      alerta={visto().perdido === true}
                    />
                  </Show>
                );
              }}
            </For>
          )}
        </Show>

        <For each={ids()}>
          {(id) => {
            const info = () => plano().lugares.get(id);
            const texto = () => String(info()?.pieza.valor ?? "");
            return (
              <Ficha
                lugar={() => info()?.lugar}
                nace={() => plano().nacimiento}
                texto={texto}
                puntos={() => info()?.pieza.vida ?? 0}
                foco={() => !r.espera() && visto().foco === id}
                peligro={() =>
                  !r.espera() && visto().perdido === true && visto().foco === id
                }
                elegible={() =>
                  toca() === "pieza" &&
                  Boolean(info()) &&
                  !visto().salieron.some((p) => p.id === id)
                }
                tocar={() => r.responder(id)}
                etiqueta={() => `Valor ${texto()}`}
              />
            );
          }}
        </For>

        <Show when={lista()}>
          {(f) => (
            <>
              <Marca
                nombre="cabeza"
                ancho={58}
                destino={() => marcaArriba(f().cabeza)}
              />
              <Marca
                nombre="cola"
                ancho={44}
                abajo
                destino={() => marcaAbajo(f().cola)}
              />
            </>
          )}
        </Show>
      </svg>

      <Show when={suma()}>
        <p class="m-0 font-mono text-sm sm:text-base">
          <span class="type-caption text-muted-foreground">
            Movimientos por desencolar:{" "}
          </span>
          {suma()}
        </p>
      </Show>

      <Show when={visto().foto.tipo === "dos-pilas"}>
        <p class="m-0 type-caption text-muted-foreground">
          Los puntos de cada valor cuentan sus paradas: entra, sale, entra,
          sale.
        </p>
      </Show>

      <Show when={c === "limite"}>
        <div class="flex flex-wrap gap-2 border-t border-border pt-4">
          <button
            type="button"
            aria-pressed={limite() === undefined ? "true" : "false"}
            class={limite() === undefined ? PRINCIPAL : BOTON}
            onClick={() => elegirLimite(undefined)}
          >
            Sin límite
          </button>
          <button
            type="button"
            aria-pressed={limite() === 4 ? "true" : "false"}
            class={limite() === 4 ? PRINCIPAL : BOTON}
            onClick={() => elegirLimite(4)}
          >
            Con límite de 4
          </button>
        </div>
      </Show>

      <Show when={c === "caso"}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <div class="flex flex-wrap gap-2">
            <For each={CASOS}>
              {(k) => (
                <button
                  type="button"
                  aria-pressed={caso() === k.id ? "true" : "false"}
                  class={caso() === k.id ? PRINCIPAL : BOTON}
                  onClick={() => elegirCaso(k.id)}
                >
                  {k.nombre}
                </button>
              )}
            </For>
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class={BOTON}
              onClick={() => probarCaso("pila")}
            >
              Usar una pila
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => probarCaso("cola")}
            >
              Usar una cola
            </button>
          </div>
          <Retos retos={RETOS_CASO} logrados={logrados()} />
        </div>
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <div class="flex flex-wrap gap-2">
            <For each={REPS}>
              {(o) => (
                <button
                  type="button"
                  aria-pressed={rep() === o.id ? "true" : "false"}
                  class={rep() === o.id ? PRINCIPAL : BOTON}
                  onClick={() => cambiar(o.id)}
                >
                  {o.nombre}
                </button>
              )}
            </For>
          </div>
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              meter();
            }}
          >
            <label class="flex w-28 flex-col gap-1 type-caption">
              Valor
              <input
                class={CAMPO}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                maxlength={6}
                autocomplete="off"
                placeholder="42"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              encolar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operarLibre(cola.desencolar())}
            >
              desencolar
            </button>
          </form>
          <Show when={aviso()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {aviso()}
            </p>
          </Show>
          <Show when={rep() === "lista"}>
            <label class="flex min-h-11 items-center gap-2 type-caption">
              <input
                type="checkbox"
                checked={olvida()}
                onChange={(e) => cambiar("lista", e.currentTarget.checked)}
              />
              Olvidar poner cola en nada al sacar el último (el error)
            </label>
          </Show>
          <Retos retos={RETOS_LIBRE} logrados={logrados()} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}
