/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onSettled,
  type Component,
} from "solid-js";
import { Dynamic } from "@solidjs/web";
import {
  Pizarra,
  comprobarParentesis,
  evaluarPosfija,
  guionDeshacer,
  guionExtremo,
  guionParentesis,
  guionPosfija,
  guionPromesa,
  guionPushPop,
  guionRecursion,
  guionTrazaLlamadas,
  guionVacia,
  guionVector,
  leerValor,
  type DisenoVacia,
  type FasePila,
  type Marco,
  type PasoLlamada,
  type PasoPila,
  type Pieza,
} from "@lib/study/escenas/pilas-y-colas";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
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

export type Capitulo =
  | "deshacer"
  | "promesa"
  | "push-pop"
  | "vector"
  | "extremo"
  | "parentesis"
  | "posfija"
  | "llamadas"
  | "recursion"
  | "vacia"
  | "libre";

type Codigo =
  | "promesa"
  | "deshacer"
  | "vector"
  | "alinicio"
  | "error"
  | "sinchequeo"
  | "parentesis"
  | "posfija";

type PasoEscena = PasoPila & { codigo?: Codigo; abierto?: boolean };
type Linea = { texto: string; fases?: readonly FasePila[] };

const con = (codigo: Codigo, pasos: readonly PasoPila[]): PasoEscena[] =>
  pasos.map((p) => ({ ...p, codigo }));

function entregar(pasos: PasoEscena[], texto: string): PasoEscena[] {
  const { mal: _mal, foco: _foco, ...fin } = pasos.at(-1)!;
  return [...pasos, { ...fin, texto, abierto: true }];
}

function pasosDe(c: Exclude<Capitulo, "llamadas" | "recursion" | "libre">) {
  switch (c) {
    case "deshacer":
      return con("deshacer", guionDeshacer());
    case "promesa":
      return con("promesa", guionPromesa());
    case "push-pop":
      return con("vector", guionPushPop());
    case "vector":
      return con("vector", guionVector());
    case "extremo": {
      const buena = guionExtremo(false);
      const mala = guionExtremo(true);
      const fin = mala.at(-1)!;
      return [
        ...con("vector", buena),
        ...con("alinicio", mala),
        {
          ...fin,
          codigo: "alinicio" as const,
          texto: `Las dos entregaron 4, 3, 2 y 1: la promesa se cumplió igual. Con el tope al final se movieron ${buena.at(-1)!.foto.movimientos} valores, y con el tope en la celda 0, ${fin.foto.movimientos}. Y crece con cada valor: pasa de O(1) a O(n).`,
        },
      ];
    }
    case "parentesis":
      return entregar(
        con("parentesis", guionParentesis()),
        "Ahora tú. Escribe abajo un texto con ( ) [ ] { } y mira dónde se rompe.",
      );
    case "posfija":
      return entregar(
        con("posfija", guionPosfija()),
        "Ahora tú. Escribe abajo una expresión con espacios entre los símbolos.",
      );
    case "vacia":
      return con("vector", guionVacia("nada"));
  }
}

const PUSH: readonly Linea[] = [
  { texto: "función push(p, x):" },
  { texto: "    si p.longitud = p.capacidad:" },
  { texto: "        crecer(p)", fases: ["crece"] },
  { texto: "    p.datos[p.longitud] ← x", fases: ["push"] },
  { texto: "    p.longitud ← p.longitud + 1", fases: ["push"] },
];
const CIERRE_POP: readonly Linea[] = [
  { texto: "    p.longitud ← p.longitud − 1", fases: ["pop"] },
  { texto: "    devolver p.datos[p.longitud]", fases: ["pop"] },
];

const CODIGO: Record<Codigo, readonly Linea[]> = {
  promesa: [
    { texto: "push(x)   # pone x encima" },
    { texto: "pop()     # quita y devuelve el de arriba", fases: ["pop"] },
    { texto: "tope()    # mira el de arriba sin quitarlo" },
  ],
  deshacer: [
    { texto: "al escribir(cambio):" },
    { texto: "    push(cambios, cambio)", fases: ["push"] },
    { texto: "al pulsar Deshacer:" },
    { texto: "    revertir(pop(cambios))", fases: ["pop"] },
  ],
  vector: [
    ...PUSH,
    { texto: "función pop(p):" },
    { texto: "    si p.longitud = 0: devolver nada", fases: ["vacia"] },
    ...CIERRE_POP,
    { texto: "función tope(p):" },
    { texto: "    devolver p.datos[p.longitud − 1]", fases: ["tope"] },
  ],
  alinicio: [
    { texto: "función push(p, x):  # tope en la celda 0" },
    { texto: "    correr todo una celda a la derecha", fases: ["push"] },
    { texto: "    p.datos[0] ← x", fases: ["push"] },
    { texto: "función pop(p):" },
    { texto: "    x ← p.datos[0]", fases: ["pop"] },
    { texto: "    correr todo una celda a la izquierda", fases: ["pop"] },
    { texto: "    devolver x", fases: ["pop"] },
  ],
  error: [
    ...PUSH,
    { texto: "función pop(p):" },
    { texto: "    si p.longitud = 0: lanzar error", fases: ["error"] },
    ...CIERRE_POP,
  ],
  sinchequeo: [
    ...PUSH,
    { texto: "función pop(p):  # nadie mira si está vacía" },
    {
      texto: "    p.longitud ← p.longitud − 1",
      fases: ["pop", "sin-definir"],
    },
    {
      texto: "    devolver p.datos[p.longitud]",
      fases: ["pop", "sin-definir"],
    },
  ],
  parentesis: [
    { texto: "para cada c en texto:" },
    { texto: "    si c abre: push(p, c)", fases: ["abre"] },
    { texto: "    si c cierra:", fases: ["cierra"] },
    { texto: "        a ← pop(p)", fases: ["cierra", "sobra"] },
    { texto: "        si a = nada: error  # cierre de más", fases: ["sobra"] },
    {
      texto: "        si a no abre c: error",
      fases: ["no-corresponde"],
    },
    { texto: "si p no está vacía: error  # falta cerrar", fases: ["falta"] },
    { texto: "devolver bien", fases: ["ok"] },
  ],
  posfija: [
    { texto: "para cada s en expresión:" },
    { texto: "    si s es un número: push(p, s)", fases: ["numero"] },
    { texto: "    si no:" },
    { texto: "        b ← pop(p)  # el de la derecha", fases: ["saca-b"] },
    { texto: "        a ← pop(p)  # el de la izquierda", fases: ["saca-a"] },
    { texto: "        push(p, a s b)", fases: ["opera"] },
    { texto: "devolver pop(p)", fases: ["resultado"] },
  ],
};

const RETOS = [
  { id: "crece", texto: "Llena el vector y haz que crezca." },
  { id: "inverso", texto: "Mete 3 valores y sácalos: salen al revés." },
  { id: "vacia", texto: "Saca de la pila vacía." },
  { id: "mueve", texto: "Activa el error y llega a 6 movimientos." },
] as const;

const DISENOS: readonly { id: DisenoVacia; nombre: string }[] = [
  { id: "nada", nombre: "Devolver nada" },
  { id: "error", nombre: "Lanzar un error" },
  { id: "sin-definir", nombre: "No comprobar" },
];

const corto = (v: number | string) => {
  const t = String(v);
  return t.length > 7 ? Number(v).toExponential(1) : t;
};

const ALTO_PLATO = 42;

interface Geo {
  ancho: number;
  alto: number;
  pozo: { x: number; y: number; w: number; h: number };
  plato: number;
  bandeja: {
    x: number;
    y: number;
    ficha: number;
    alto: number;
    porFila: number;
  };
  rotuloBandeja: { x: number; y: number };
  vector: { x: number; y: number; celda: number; alto: number };
}

function geometria(angosto: boolean, huecos: number, celdas: number): Geo {
  const plato = huecos <= 8 ? ALTO_PLATO : (8 * ALTO_PLATO) / huecos;
  const h = huecos * plato + 6;
  if (angosto) {
    const pozo = { x: 2, y: 8, w: 130, h };
    const yVector = pozo.y + h + 76;
    return {
      ancho: 340,
      alto: yVector + 96,
      pozo,
      plato,
      bandeja: { x: 150, y: 34, ficha: 56, alto: 44, porFila: 3 },
      rotuloBandeja: { x: 150, y: 22 },
      vector: {
        x: 38,
        y: yVector,
        celda: 302 / Math.max(celdas, 8),
        alto: 50,
      },
    };
  }
  const pozo = { x: 20, y: 8, w: 170, h };
  return {
    ancho: 760,
    alto: Math.max(h + 44, 270),
    pozo,
    plato,
    bandeja: {
      x: 300,
      y: Math.max(h + 8 - 52, 158),
      ficha: 58,
      alto: 46,
      porFila: 7,
    },
    rotuloBandeja: { x: 300, y: Math.max(h + 8 - 62, 148) },
    vector: {
      x: 300,
      y: 42,
      celda: 448 / Math.max(celdas, 8),
      alto: 56,
    },
  };
}

function Celda(props: {
  c: number;
  geo: () => Geo;
  foto: () => PasoPila["foto"];
  conFoco: () => boolean;
  elegible: () => boolean;
  responder: () => void;
}) {
  let texto: SVGTextElement | undefined;
  const pieza = () => props.foto().celdas[props.c] ?? null;
  const usada = () => props.c < props.foto().longitud;
  const x = () => props.geo().vector.x + props.c * props.geo().vector.celda;

  createEffect(
    () => ({
      photo: props.foto(),
      id: pieza()?.id,
      used: usada(),
      cell: props.geo().vector.celda,
    }),
    (next, antes) => {
      const id = next.id;
      if (!texto || !antes || reducido() || !next.used || id === undefined)
        return;
      const previa = antes.photo.celdas.findIndex((p) => p?.id === id);
      if (previa < 0 || previa === props.c) return;
      gsap.fromTo(
        texto,
        { x: (previa - props.c) * next.cell },
        { x: 0, duration: 0.45, ease: "power2.inOut" },
      );
    },
  );

  const elegir = () => {
    if (props.elegible()) props.responder();
  };
  return (
    <g
      role={props.elegible() ? "button" : undefined}
      tabindex={props.elegible() ? 0 : undefined}
      aria-label={props.elegible() ? `Celda ${props.c}` : undefined}
      onClick={elegir}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          elegir();
        }
      }}
      class={props.elegible() ? "cursor-pointer focus-ring" : undefined}
    >
      <rect
        x={x() + 2}
        y={props.geo().vector.y}
        width={props.geo().vector.celda - 4}
        height={props.geo().vector.alto}
        rx="8"
        stroke-width="1.5"
        stroke-dasharray={usada() ? undefined : "4 4"}
        data-foco={props.conFoco() ? "" : undefined}
        data-elegible={props.elegible() ? "" : undefined}
        class={[
          "escena-cubeta transition-colors duration-200",
          usada() ? "" : "fill-none stroke-border",
        ]}
      />
      <text
        ref={texto}
        x={x() + props.geo().vector.celda / 2}
        y={props.geo().vector.y + props.geo().vector.alto / 2}
        text-anchor="middle"
        dominant-baseline="central"
        font-size={String(Math.min(18, props.geo().vector.celda * 0.42))}
        opacity={usada() ? 1 : 0.5}
        class={[
          "font-mono font-semibold",
          usada() ? "fill-foreground" : "fill-muted-foreground",
        ]}
      >
        {pieza() ? corto(pieza()!.valor) : ""}
      </text>
      <text
        x={x() + props.geo().vector.celda / 2}
        y={props.geo().vector.y + props.geo().vector.alto + 16}
        text-anchor="middle"
        class="fill-muted-foreground font-mono text-[12px]"
      >
        {props.c}
      </text>
    </g>
  );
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

function EscenaVectorPila(props: {
  capitulo: Exclude<Capitulo, "llamadas" | "recursion">;
}) {
  const libre = props.capitulo === "libre";
  let pizarra = new Pizarra();
  const inicial = (): PasoEscena[] =>
    props.capitulo === "libre"
      ? [
          pizarra.paso(
            "inicio",
            "La pila es tuya: push, pop y tope, y debajo el vector que la guarda.",
          ),
        ]
      : pasosDe(props.capitulo);

  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [propio, setPropio] = createSignal(false);
  const [diseno, setDiseno] = createSignal<DisenoVacia>("nada");
  const [alInicio, setAlInicio] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const r = usarRecorrido<PasoEscena>({
    raiz: () => raiz,
    inicial,
    libre,
    tiempo: 1100,
  });

  const visto = createMemo(() =>
    r.espera() && r.paso().ocultar ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const foto = () => visto().foto;
  const toca = () => (r.espera() ? r.paso().toca : undefined);

  const huecos = createMemo(() =>
    libre ? 8 : Math.max(4, ...r.pasos().map((p) => p.foto.pila.length)),
  );
  const celdas = createMemo(() =>
    Math.max(...r.pasos().map((p) => p.foto.capacidad)),
  );
  const geo = createMemo(() => geometria(angosto(), huecos(), celdas()));

  const ids = createMemo(() => {
    const vistos = new Set<number>();
    for (const p of r.pasos())
      for (const x of [...p.foto.pila, ...p.salida]) vistos.add(x.id);
    return [...vistos];
  });

  const lugares = createMemo(() => {
    const g = geo();
    const m = new Map<number, { pieza: Pieza; lugar: Lugar }>();
    const p = visto();
    const zona = g.bandeja;
    p.salida.slice(-zona.porFila * 2).forEach((pieza, k) => {
      m.set(pieza.id, { pieza, lugar: bandeja(zona, k) });
    });
    p.foto.pila.forEach((pieza, k) => {
      m.set(pieza.id, {
        pieza,
        lugar: {
          x: g.pozo.x + 8,
          y: g.pozo.y + g.pozo.h - (k + 1) * g.plato - 2,
          w: g.pozo.w - 16,
          h: g.plato - 4,
          tenue:
            p.alcance === "tope" && k < p.foto.pila.length - 1 ? true : false,
        },
      });
    });
    return m;
  });

  const piezaDe = (id: number) => lugares().get(id)?.pieza;
  const conFoco = (id: number) => !r.espera() && visto().foco === id;
  const celdaFoco = () => {
    const f = visto().foco;
    return r.espera() || f === undefined
      ? -1
      : foto().celdas.findIndex((c) => c?.id === f);
  };

  const lineas = () => {
    const p = visto();
    const codigo: Codigo =
      p.codigo ??
      (diseno() === "error"
        ? "error"
        : diseno() === "sin-definir"
          ? "sinchequeo"
          : alInicio()
            ? "alinicio"
            : "vector");
    return CODIGO[codigo].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.fases?.includes(p.fase),
    }));
  };

  const lograr = (id: string) => {
    if (!logrados().has(id)) setLogrados(new Set([...logrados(), id]));
  };
  const operar = (o: Parameters<Pizarra["ejecutar"]>[0]) => {
    const nuevos = pizarra.ejecutar(o);
    r.agregar(nuevos);
    if (nuevos.some((p) => p.fase === "crece")) lograr("crece");
    if (nuevos.some((p) => p.fase === "vacia")) lograr("vacia");
    const fin = nuevos.at(-1)!;
    if (fin.salida.length >= 3 && fin.foto.pila.length === 0) lograr("inverso");
    if (pizarra.pila.topeAlInicio && fin.foto.movimientos >= 6) lograr("mueve");
  };
  const meter = () => {
    const valor = leerValor(entrada());
    if (valor === undefined)
      return void setAviso(
        "Escribe un entero de hasta 3 cifras o una palabra corta.",
      );
    if (pizarra.lleno)
      return void setAviso(`Este escenario admite ${Pizarra.MAXIMO} valores.`);
    setAviso("");
    setEntrada("");
    operar({ op: "push", valor });
  };
  const reiniciar = () => {
    pizarra = new Pizarra({ topeAlInicio: alInicio() });
    setPropio(false);
    setAviso("");
    if (props.capitulo === "vacia") r.poner(con("vector", guionVacia("nada")));
    else r.poner(inicial());
    setDiseno("nada");
  };
  const reproducir = (pasos: readonly PasoEscena[]) => {
    r.poner(pasos.slice(0, 1));
    r.agregar(pasos.slice(1));
  };
  const probarTexto = () => {
    setPropio(true);
    const t = entrada();
    if (props.capitulo === "parentesis")
      return reproducir(con("parentesis", comprobarParentesis(t).pasos));
    reproducir(con("posfija", evaluarPosfija(t).pasos));
  };
  const elegirDiseno = (d: DisenoVacia) => {
    setDiseno(d);
    r.poner(guionVacia(d));
  };

  const editable = () =>
    (props.capitulo === "parentesis" || props.capitulo === "posfija") &&
    (propio() || r.paso().abierto === true);

  const tope = () => {
    const p = foto().pila.at(-1);
    return p ? corto(p.valor) : "nada";
  };
  const veredicto = () => {
    const f = visto().fase;
    if (visto().mal !== undefined) return "Aquí se rompe";
    return f === "ok" ? "Cierra bien" : "Sigue";
  };
  const operacion = () => {
    const c = visto().calculo;
    if (!c) return "·";
    return `${c.a ?? "?"} ${c.op ?? ""} ${c.b ?? "?"}${c.r === undefined ? "" : ` = ${corto(c.r)}`}`;
  };

  const alturaSvg = () => geo().alto;
  const paso = () => visto();

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show
        when={props.capitulo === "parentesis"}
        fallback={
          <Show
            when={props.capitulo === "posfija"}
            fallback={
              <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
                <Estacion
                  nombre="longitud"
                  valor={String(foto().longitud)}
                  activa={paso().fase === "push" || paso().fase === "pop"}
                  alerta={foto().longitud < 0}
                />
                <Estacion
                  nombre="capacidad"
                  valor={String(foto().capacidad)}
                  activa={paso().fase === "crece"}
                />
                <Estacion
                  nombre="tope"
                  valor={tope()}
                  activa={paso().fase === "tope"}
                />
                <Estacion
                  nombre="movimientos"
                  valor={String(foto().movimientos)}
                  activa={
                    paso().fase === "crece" ||
                    (foto().movimientos > 0 &&
                      (paso().fase === "push" || paso().fase === "pop"))
                  }
                />
              </div>
            }
          >
            <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
              <Estacion
                nombre="operación"
                valor={operacion()}
                activa={paso().fase === "opera"}
              />
              <Estacion
                nombre="en la pila"
                valor={String(foto().pila.length)}
                activa={paso().fase === "resultado" && paso().mal === undefined}
                alerta={paso().mal !== undefined}
              />
            </div>
          </Show>
        }
      >
        <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
          <Estacion
            nombre="abierto más reciente"
            valor={tope()}
            activa={paso().fase === "abre"}
          />
          <Estacion
            nombre="veredicto"
            valor={veredicto()}
            activa={paso().fase === "ok"}
            alerta={paso().mal !== undefined}
          />
        </div>
      </Show>

      <Show when={paso().documento !== undefined}>
        <div class="escena-estacion flex min-h-16 flex-col gap-0.5 rounded-2xl px-4 py-2">
          <span class="type-caption text-muted-foreground">Tu documento</span>
          <span class="font-serif text-lg">
            {paso().documento || "(vacío)"}
          </span>
        </div>
      </Show>

      <Cinta
        titulo={
          props.capitulo === "parentesis"
            ? "El texto, carácter a carácter"
            : props.capitulo === "posfija"
              ? "La expresión, símbolo a símbolo"
              : "Las operaciones, en orden"
        }
        fichas={paso().cinta}
        cursor={r.espera() ? undefined : paso().cursor}
        mal={r.espera() ? undefined : paso().mal}
        elegir={toca() === "cinta" ? (i) => r.responder(i) : undefined}
      />

      <svg
        role="group"
        aria-label={`Pila con ${foto().pila.length} valores${
          foto().pila.length
            ? `, de abajo arriba: ${foto()
                .pila.map((x) => x.valor)
                .join(", ")}`
            : ""
        }. Vector de ${foto().capacidad} celdas con longitud ${foto().longitud}.`}
        viewBox={`0 0 ${geo().ancho} ${alturaSvg()}`}
        class="h-auto w-full text-foreground"
      >
        <Pozo {...geo().pozo} nombre="La pila" />
        <Rotulo {...geo().rotuloBandeja} texto="Salió" />
        <Rotulo
          x={geo().vector.x + 2}
          y={geo().vector.y - 30}
          texto="El vector que la guarda"
        />
        <For each={Array.from({ length: foto().capacidad }, (_, c) => c)}>
          {(c) => (
            <Celda
              c={c}
              geo={geo}
              foto={foto}
              conFoco={() => celdaFoco() === c}
              elegible={() => toca() === "celda"}
              responder={() => r.responder(c)}
            />
          )}
        </For>
        <Show when={foto().fuera}>
          {(f) => (
            <g class="text-destructive">
              <rect
                x={geo().vector.x - geo().vector.celda + 2}
                y={geo().vector.y}
                width={geo().vector.celda - 4}
                height={geo().vector.alto}
                rx="8"
                stroke-width="1.5"
                class="fill-destructive/15 stroke-destructive"
              />
              <text
                x={geo().vector.x - geo().vector.celda / 2}
                y={geo().vector.y + geo().vector.alto / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[17px] font-semibold"
              >
                {f().valor}
              </text>
              <text
                x={geo().vector.x - geo().vector.celda / 2}
                y={geo().vector.y + geo().vector.alto + 16}
                text-anchor="middle"
                class="fill-current font-mono text-[12px]"
              >
                −1
              </text>
            </g>
          )}
        </Show>
        <Show when={foto().longitud > 0}>
          <path
            d={`M${geo().vector.x + 2} ${geo().vector.y + geo().vector.alto + 22} v4 h${foto().longitud * geo().vector.celda - 4} v-4`}
            fill="none"
            stroke-width="1.5"
            class="stroke-foreground"
          />
        </Show>
        <text
          x={geo().vector.x + 2}
          y={geo().vector.y + geo().vector.alto + 42}
          class="fill-muted-foreground text-[13px]"
        >
          {`longitud ${foto().longitud}: las celdas que cuentan`}
        </text>
        <Marca
          nombre="tope"
          ancho={44}
          destino={() => {
            const f = foto();
            const celda = f.longitud - 1;
            if (f.longitud <= 0) return undefined;
            const i = alInicio() || paso().codigo === "alinicio" ? 0 : celda;
            const g = geo().vector;
            return { x: g.x + (i + 0.5) * g.celda - 22, y: g.y - 26 };
          }}
        />
        <For each={ids()}>
          {(id) => {
            const lugar = () => lugares().get(id)?.lugar;
            const texto = () => {
              const v = piezaDe(id)?.valor;
              return v === undefined ? "" : corto(v);
            };
            return (
              <Ficha
                lugar={lugar}
                nace={() => ({
                  x: geo().pozo.x + 8,
                  y: geo().pozo.y - 40,
                })}
                texto={texto}
                foco={() => conFoco(id)}
                peligro={() =>
                  !r.espera() &&
                  paso().fase === "sin-definir" &&
                  paso().foco === id
                }
                elegible={() =>
                  toca() === "pieza" && foto().pila.some((x) => x.id === id)
                }
                tocar={() => r.responder(id)}
                etiqueta={() => `Valor ${texto()}`}
              />
            );
          }}
        </For>
      </svg>

      <Show when={paso().alcance}>
        <p class="m-0 type-caption text-muted-foreground">
          {paso().alcance === "todas"
            ? "Todas las celdas están a tu alcance."
            : "Solo el de arriba está a tu alcance: los demás se ven atenuados."}
        </p>
      </Show>

      <Show when={props.capitulo === "vacia"}>
        <fieldset class="m-0 flex flex-col gap-2 border-t border-border p-0 pt-4">
          <legend class="contents type-caption">
            Elige qué hace pop con la pila vacía:
          </legend>
          <div class="flex flex-wrap gap-2">
            <For each={DISENOS}>
              {(d) => (
                <button
                  type="button"
                  aria-pressed={diseno() === d.id ? "true" : "false"}
                  class={diseno() === d.id ? PRINCIPAL : BOTON}
                  onClick={() => elegirDiseno(d.id)}
                >
                  {d.nombre}
                </button>
              )}
            </For>
          </div>
        </fieldset>
      </Show>

      <Show when={editable()}>
        <form
          class="flex flex-wrap items-end gap-2 border-t border-border pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            probarTexto();
          }}
        >
          <label class="flex min-w-48 flex-1 flex-col gap-1 type-caption">
            {props.capitulo === "parentesis"
              ? "Tu texto, hasta 16 caracteres"
              : "Tu expresión, por ejemplo 5 1 2 + 4 * +"}
            <input
              class={CAMPO}
              value={entrada()}
              onInput={(e) => setEntrada(e.currentTarget.value)}
              maxlength={props.capitulo === "parentesis" ? 16 : 32}
              autocomplete="off"
              spellcheck="false"
              placeholder={
                props.capitulo === "parentesis" ? "{[()]}" : "2 3 + 4 *"
              }
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            {props.capitulo === "parentesis" ? "Comprobar" : "Evaluar"}
          </button>
        </form>
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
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
              push
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar({ op: "pop" })}
            >
              pop
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar({ op: "tope" })}
            >
              tope
            </button>
          </form>
          <Show when={aviso()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {aviso()}
            </p>
          </Show>
          <label class="flex min-h-11 items-center gap-2 type-caption">
            <input
              type="checkbox"
              checked={alInicio()}
              onChange={(e) => {
                setAlInicio(e.currentTarget.checked);
                flush();
                reiniciar();
              }}
            />
            Poner el tope en la celda 0 (el error)
          </label>
          <Retos retos={RETOS} logrados={logrados()} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}

const PROGRAMAS = {
  llamadas: [
    "función a():",
    "    b()",
    '    imprimir "fin a"',
    "función b():",
    "    c()",
    '    imprimir "fin b"',
    "función c():",
    '    imprimir "c"',
  ],
  recursion: [
    "función fact(n):",
    "    si n ≤ 1: devolver 1",
    "    r ← fact(n − 1)",
    "    devolver n × r",
  ],
  infinita: [
    "función fact(n):",
    "    # falta el caso que no llama a nadie",
    "    r ← fact(n − 1)",
    "    devolver n × r",
  ],
};

const ALTO_MARCO = 46;

function EscenaLlamadas(props: { capitulo: "llamadas" | "recursion" }) {
  const recursion = props.capitulo === "recursion";
  const guion = (roto: boolean) =>
    recursion ? guionRecursion(roto) : guionTrazaLlamadas();

  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const [sinBase, setSinBase] = createSignal(false);

  const r = usarRecorrido<PasoLlamada>({
    raiz: () => raiz,
    inicial: () => guion(false),
    tiempo: 1200,
  });
  const visto = createMemo(() =>
    r.espera() && r.paso().ocultar ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const toca = () => (r.espera() ? r.paso().toca : undefined);

  const huecos = createMemo(() =>
    Math.max(3, ...r.pasos().map((p) => p.marcos.length)),
  );
  const geo = createMemo(() => {
    const h = huecos() * ALTO_MARCO + 6;
    return angosto()
      ? {
          ancho: 340,
          alto: h + 200,
          pozo: { x: 2, y: 8, w: 336, h },
          zona: { x: 2, y: h + 66, ficha: 165, alto: 46, porFila: 2 },
          rotulo: { x: 2, y: h + 56 },
        }
      : {
          ancho: 760,
          alto: Math.max(h + 44, 240),
          pozo: { x: 16, y: 8, w: 380, h },
          zona: { x: 430, y: 34, ficha: 150, alto: 46, porFila: 2 },
          rotulo: { x: 430, y: 22 },
        };
  });

  const ids = createMemo(() => {
    const todos = new Set<number>();
    for (const p of r.pasos())
      for (const m of [...p.marcos, ...p.terminados]) todos.add(m.id);
    return [...todos];
  });
  const lugares = createMemo(() => {
    const g = geo();
    const v = visto();
    const m = new Map<number, { marco: Marco; lugar: Lugar }>();
    v.terminados.forEach((marco, k) =>
      m.set(marco.id, { marco, lugar: bandeja(g.zona, k) }),
    );
    v.marcos.forEach((marco, k) =>
      m.set(marco.id, {
        marco,
        lugar: {
          x: g.pozo.x + 8,
          y: g.pozo.y + g.pozo.h - (k + 1) * ALTO_MARCO - 2,
          w: g.pozo.w - 16,
          h: ALTO_MARCO - 4,
        },
      }),
    );
    return m;
  });

  const lineas = () => {
    const programa = recursion
      ? PROGRAMAS[sinBase() ? "infinita" : "recursion"]
      : PROGRAMAS.llamadas;
    return programa.map((texto, k) => ({
      texto,
      activa: !r.espera() && visto().linea === k,
    }));
  };
  const cambiarBase = (quitar: boolean) => {
    setSinBase(quitar);
    r.poner(guion(quitar));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
        <Estacion
          nombre="marcos en la pila"
          valor={String(visto().marcos.length)}
          activa={visto().fase === "entra"}
          alerta={visto().desborde === true}
        />
        <Estacion
          nombre={recursion ? "último resultado" : "impreso"}
          valor={
            recursion
              ? String(visto().terminados.at(-1)?.devuelve ?? "·")
              : visto().impreso.join(", ") || "·"
          }
          activa={visto().fase === "sale"}
        />
      </div>

      <svg
        role="group"
        aria-label={`Pila de llamadas con ${visto().marcos.length} marcos${
          visto().marcos.length
            ? `: ${visto()
                .marcos.map((m) => m.nombre)
                .join(", ")}`
            : ""
        }.`}
        viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
        class="h-auto w-full text-foreground"
      >
        <Pozo
          {...geo().pozo}
          nombre="La pila de llamadas"
          alerta={visto().desborde === true}
        />
        <Rotulo {...geo().rotulo} texto="Ya terminaron" />
        <For each={ids()}>
          {(id) => {
            const marco = () => lugares().get(id)?.marco;
            const enPila = () => visto().marcos.some((m) => m.id === id);
            return (
              <Ficha
                lugar={() => lugares().get(id)?.lugar}
                nace={() => ({ x: geo().pozo.x + 8, y: geo().pozo.y - 44 })}
                texto={() => marco()?.nombre ?? ""}
                detalle={() => {
                  const m = marco();
                  if (!m) return "";
                  if (m.devuelve !== undefined && !enPila())
                    return `devolvió ${m.devuelve}`;
                  return m.detalle;
                }}
                foco={() => !r.espera() && visto().foco === id}
                peligro={() => visto().desborde === true}
                elegible={() => toca() === "marco" && enPila()}
                tocar={() => r.responder(id)}
                etiqueta={() => `Marco ${marco()?.nombre ?? ""}`}
              />
            );
          }}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Un marco guarda las variables de esa llamada y el punto al que debe
        volver.
      </p>

      <Show when={recursion}>
        <label class="flex min-h-11 items-center gap-2 border-t border-border pt-3 type-caption">
          <input
            type="checkbox"
            checked={sinBase()}
            onChange={(e) => cambiarBase(e.currentTarget.checked)}
          />
          Quitar el caso que no llama a nadie (el error)
        </label>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={() => cambiarBase(sinBase())} />
      </Lateral>
    </div>
  );
}

function escenaDe(c: Capitulo): Component {
  if (c === "llamadas" || c === "recursion")
    return () => <EscenaLlamadas capitulo={c} />;
  return () => <EscenaVectorPila capitulo={c} />;
}

export default function EscenaPila(props: { capitulo: Capitulo }) {
  return <Dynamic component={escenaDe(props.capitulo)} />;
}
