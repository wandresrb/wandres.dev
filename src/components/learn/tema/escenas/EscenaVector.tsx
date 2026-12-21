/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
} from "solid-js";
import {
  MEMORIA,
  Vector,
  direccion,
  guion,
  leerValor,
  type Fase,
  type Operacion,
  type Opciones,
  type Paso,
  type Valor,
  type Vuelo,
} from "@lib/study/escenas/vector-dinamico";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";

export type Capitulo =
  | "hueco"
  | "alternativas"
  | "realocar"
  | "sitio"
  | "orden"
  | "trampa"
  | "traza"
  | "libre";

type Codigo =
  "agregar" | "uno" | "fija" | "sitio" | "liberar" | "pisar" | "trampa";
type PasoEscena = Paso & { codigo?: Codigo };

const agregar = (...valores: Valor[]): Operacion[] =>
  valores.map((valor) => ({ op: "agregar", valor }));

const con = (codigo: Codigo, pasos: readonly Paso[]): PasoEscena[] =>
  pasos.map((p) => ({ ...p, codigo }));

const LLENO = [3, 1, 4, 1];
const AJENOS = [{ base: 4, valores: ["x", "y"] }];
const MUCHOS = [1, 2, 3, 4, 5, 6, 7, 8];
const CASI_LLENA = [{ base: 8, valores: Array<Valor>(MEMORIA - 8).fill("x") }];

const OPCION = (v: string, etiqueta = v) => ({ valor: v, etiqueta });

function pasosDe(capitulo: Exclude<Capitulo, "libre">): PasoEscena[] {
  switch (capitulo) {
    case "hueco":
      return guion(
        { capacidad: 4, valores: [3, 1, 4] },
        [{ op: "agregar", valor: 1, pregunta: "celda" }],
        "Cuatro celdas reservadas y tres en uso. Arriba ves los dos números que hacen falta: longitud, los valores en uso, y capacidad, las celdas reservadas.",
      ).pasos;
    case "alternativas": {
      const sobra = guion(
        { capacidad: 24, valores: [5, 8, 2] },
        [],
        "Reservas 24 celdas por si acaso y llegan 3 valores. Las otras 21 quedan ocupadas sin servir para nada.",
      ).pasos;
      const falta = con(
        "fija",
        guion(
          { capacidad: 8, valores: MUCHOS, fija: true },
          agregar(9),
          "Ahora reservas 8 y llegan 9. Un array no crece.",
        ).pasos,
      );
      const uno = guion(
        { capacidad: 1, valores: [1], crece: (c) => c + 1, compacto: true },
        agregar(2, 3, 4, 5),
        "La versión sencilla: que cada agregar pida un bloque una celda mayor. Mira el contador de copias.",
      );
      const copias = uno.vector.foto().copias;
      return [
        ...sobra,
        ...falta,
        ...con(
          "uno",
          uno.pasos.filter(
            (p) =>
              p.fase !== "mira" &&
              p.fase !== "reserva" &&
              p.fase !== "referencia",
          ),
        ),
        {
          ...uno.vector.inicio(
            `5 valores y ya van ${copias} copias: cada agregar copió todo. La solución separa las celdas reservadas de las que están en uso.`,
          ),
          codigo: "uno",
        },
      ];
    }
    case "realocar":
      return guion(
        { capacidad: 4, valores: LLENO, otros: AJENOS },
        [{ op: "agregar", valor: 42, pregunta: "reserva" }],
        "Longitud 4 y capacidad 4: el bloque está lleno. Justo detrás viven otros datos del programa. Llega el 42.",
      ).pasos;
    case "sitio":
      return [
        ...con(
          "sitio",
          guion(
            { capacidad: 4, valores: LLENO, extender: true },
            agregar(42),
            "Primer caso: detrás del bloque no hay nadie. El sistema puede extenderlo, y es lo que intenta realloc en C.",
          ).pasos,
        ),
        ...con(
          "sitio",
          guion(
            {
              capacidad: 4,
              valores: LLENO,
              otros: AJENOS,
              extender: true,
              compacto: true,
            },
            agregar(42),
            "Segundo caso, el normal: la memoria está llena de otros datos. El mismo intento no puede extender nada.",
          ).pasos,
        ),
      ];
    case "orden":
      return [
        ...con(
          "liberar",
          guion(
            { capacidad: 4, valores: LLENO, orden: "liberar-primero" },
            agregar(42),
            "Mismo vector, pasos cambiados: liberar y después copiar. Sigue las celdas en rojo.",
          ).pasos,
        ),
        ...con(
          "pisar",
          guion(
            {
              capacidad: 8,
              valores: MUCHOS,
              otros: CASI_LLENA,
              orden: "pisar-referencia",
            },
            agregar(9),
            "Otro error: guardar la reserva en v.datos sin esperar a saber si funcionó. Esta memoria no tiene sitio.",
          ).pasos,
        ),
        ...con(
          "agregar",
          guion(
            { capacidad: 8, valores: MUCHOS, otros: CASI_LLENA },
            agregar(9),
            "La misma memoria con el orden seguro: reservar, copiar, cambiar la referencia y liberar.",
          ).pasos,
        ),
      ];
    case "trampa":
      return con(
        "trampa",
        guion(
          { capacidad: 4, valores: [3, 1, 4], compacto: true },
          [
            { op: "referencia", i: 0 },
            ...agregar(1),
            { op: "leer-referencia" },
            ...agregar(99),
            { op: "mirar-referencia" },
            {
              op: "leer-referencia",
              opciones: [
                OPCION("3"),
                OPCION("99"),
                OPCION("nada", "Nada: se rompe"),
              ],
            },
            { op: "otro", valor: 77 },
            {
              op: "leer-referencia",
              opciones: [OPCION("3"), OPCION("77"), OPCION("99")],
            },
            { op: "leer-indice", i: 0 },
          ],
          "Una referencia es una dirección de memoria guardada en una variable. Vamos a tomar una al primer valor, y a guardar también su índice: 0.",
        ).pasos,
      );
    case "traza": {
      const t = guion(
        { capacidad: 1, compacto: true },
        [
          { op: "agregar", valor: 10, pregunta: "copia" },
          { op: "referencia", i: 0 },
          ...[20, 30, 40, 50].map((valor): Operacion => ({
            op: "agregar",
            valor,
            pregunta: "copia",
          })),
        ],
        "Un vector vacío con capacidad 1, que duplica. Llegan 10, 20, 30, 40 y 50. Antes de cada uno, di si copia.",
      );
      const f = t.vector.foto();
      return [
        ...t.pasos,
        t.vector.inicio(
          `${f.copias} copias para ${f.longitud} valores, y el bloque cambió ${f.realocaciones} veces. La referencia r sirvió tras agregar 10 y dejó de servir con el 20.`,
        ),
      ];
    }
  }
}

const RETOS = [
  { id: "copia", texto: "Haz un agregar que copie." },
  { id: "colgar", texto: "Toma r y déjala colgando." },
  { id: "ajena", texto: "Haz que r lea un dato de otra parte del programa." },
  {
    id: "agotar",
    texto: "Agota la memoria y mira que el vector sigue entero.",
  },
  { id: "basura", texto: "Activa el error y lee basura en v[0]." },
] as const;

type Linea = {
  texto: string;
  fases?: readonly Fase[];
  ops?: readonly string[];
};

const reserva = (expresion: string, capacidad: string): Linea[] => [
  { texto: "función agregar(v, x):" },
  { texto: "    si v.longitud = v.capacidad:", fases: ["mira"] },
  {
    texto: `        nuevo ← reservar(${expresion})`,
    fases: ["bloqueado", "reserva", "sin-memoria"],
  },
  { texto: "        para i desde 0 hasta v.longitud − 1:" },
  { texto: "            nuevo[i] ← v.datos[i]", fases: ["copia"] },
  { texto: "        viejo ← v.datos" },
  { texto: "        v.datos ← nuevo", fases: ["referencia"] },
  { texto: `        v.capacidad ← ${capacidad}`, fases: ["referencia"] },
  { texto: "        liberar(viejo)", fases: ["libera"] },
  { texto: "    v.datos[v.longitud] ← x", fases: ["escribe"] },
  { texto: "    v.longitud ← v.longitud + 1", fases: ["escribe"] },
];

const CODIGO: Record<Codigo, readonly Linea[]> = {
  agregar: reserva("2 × v.capacidad", "2 × v.capacidad"),
  uno: reserva("v.capacidad + 1", "v.capacidad + 1"),
  fija: [
    { texto: "función agregar(a, x):" },
    { texto: "    si a.longitud = a.capacidad:", fases: ["mira"] },
    { texto: "        fallar  # un array no crece", fases: ["sin-memoria"] },
    { texto: "    a.datos[a.longitud] ← x", fases: ["escribe"] },
  ],
  sitio: [
    { texto: "función agregar(v, x):" },
    { texto: "    si v.longitud = v.capacidad:", fases: ["mira"] },
    { texto: "        si detrás hay sitio:", fases: ["bloqueado"] },
    { texto: "            extender el bloque", fases: ["extiende"] },
    { texto: "        si no:" },
    {
      texto: "            nuevo ← reservar(2 × v.capacidad)",
      fases: ["reserva"],
    },
    { texto: "            copiar y cambiar v.datos", fases: ["copia"] },
    { texto: "            liberar(viejo)", fases: ["referencia"] },
    { texto: "    v.datos[v.longitud] ← x", fases: ["escribe"] },
  ],
  liberar: [
    {
      texto: "función agregar(v, x):  # orden equivocado",
      fases: ["mira", "bloqueado"],
    },
    { texto: "    nuevo ← reservar(2 × v.capacidad)", fases: ["reserva"] },
    { texto: "    liberar(v.datos)  # demasiado pronto", fases: ["libera"] },
    { texto: "    para i desde 0 hasta v.longitud − 1:" },
    { texto: "        nuevo[i] ← v.datos[i]", fases: ["copia"] },
    { texto: "    v.datos ← nuevo", fases: ["referencia"] },
    { texto: "    v.datos[v.longitud] ← x", fases: ["escribe"] },
  ],
  pisar: [
    { texto: "función agregar(v, x):  # orden equivocado" },
    { texto: "    si v.longitud = v.capacidad:", fases: ["mira"] },
    {
      texto: "        v.datos ← reservar(2 × v.capacidad)",
      fases: ["bloqueado", "sin-memoria"],
    },
    { texto: "        # ¿y si la reserva devuelve nada?" },
  ],
  trampa: [
    { texto: "r ← referencia a v[0]", fases: ["toma"], ops: ["referencia"] },
    { texto: "i ← 0" },
    {
      texto: "agregar(v, x)",
      fases: ["mira", "reserva", "copia", "referencia", "escribe"],
    },
    { texto: "leer r", ops: ["leer-referencia", "mirar-referencia"] },
    { texto: "otro dato ← reservar(1)", fases: ["otro"] },
    { texto: "leer v[i]", ops: ["leer-indice"] },
  ],
};

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

const COLUMNAS = 8;
const ANCHO = 760;
const ANGOSTO = 340;
const CELDA_ALTO = 54;
const BANDERA = 22;
const CORCHETE = 24;
const PASO_FILA = BANDERA + CELDA_ALTO + CORCHETE;

const lugar = (c: number, ancho: number) => {
  const w = ancho / COLUMNAS;
  return {
    x: (c % COLUMNAS) * w + 2,
    y: Math.floor(c / COLUMNAS) * PASO_FILA + BANDERA,
    w: w - 4,
  };
};

function tramosDe(base: number, tam: number) {
  const tramos: { base: number; tam: number }[] = [];
  let c = base;
  while (c < base + tam) {
    const hueco = COLUMNAS - (c % COLUMNAS);
    const largo = Math.min(hueco, base + tam - c);
    tramos.push({ base: c, tam: largo });
    c += largo;
  }
  return tramos;
}

function Bandera(props: {
  nombre: string;
  destino: () => { x: number; y: number } | undefined;
  alerta?: () => boolean;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el || !d) return;
      if (!antes || reducido()) gsap.set(el, { x: d.x, y: d.y });
      else
        gsap.to(el, { x: d.x, y: d.y, duration: 0.65, ease: "power2.inOut" });
    },
  );
  const alerta = () => props.alerta?.() ?? false;
  return (
    <g ref={el} opacity={props.destino() ? 1 : 0}>
      <rect
        width="24"
        height="18"
        rx="5"
        class={alerta() ? "fill-destructive" : "fill-foreground"}
      />
      <path
        d="M8 18 L12 23 L16 18 Z"
        class={alerta() ? "fill-destructive" : "fill-foreground"}
      />
      <text
        x="12"
        y="9.5"
        text-anchor="middle"
        dominant-baseline="central"
        class={`font-mono text-[13px] font-semibold fill-background`}
      >
        {props.nombre}
      </text>
    </g>
  );
}

function Viajero(props: {
  vuelo: Vuelo;
  ancho: number;
  demora: number;
  fin: () => void;
}) {
  let el: SVGGElement | undefined;
  const de = lugar(props.vuelo.de, props.ancho);
  const a = lugar(props.vuelo.a, props.ancho);
  onSettled(() => {
    if (!el) return;
    gsap.set(el, { x: de.x, y: de.y });
    gsap
      .timeline({ delay: props.demora, onComplete: props.fin })
      .set(el, { opacity: 1 })
      .to(el, { x: a.x, duration: 0.7, ease: "power2.inOut" }, 0)
      .to(
        el,
        { y: Math.min(de.y, a.y) - 16, duration: 0.3, ease: "power2.out" },
        0,
      )
      .to(el, { y: a.y, duration: 0.4, ease: "power2.in" }, 0.3)
      .set(el, { opacity: 0 });
  });
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <g ref={el} opacity="0">
      <rect
        width={de.w}
        height={CELDA_ALTO}
        rx="9"
        stroke-width="2"
        class="fill-card stroke-gold"
      />
      <text
        x={de.w / 2}
        y={CELDA_ALTO / 2 - 5}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-foreground font-mono text-[19px] font-semibold"
      >
        {String(props.vuelo.valor ?? "?")}
      </text>
    </g>
  );
}

function Estacion(props: { nombre: string; valor: string; activa?: boolean }) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-2.5 py-2 sm:px-4"
    >
      <span class="truncate type-caption text-muted-foreground">
        {props.nombre}
      </span>
      <span class="truncate font-mono text-base font-semibold sm:text-lg">
        {props.valor}
      </span>
    </div>
  );
}

export default function EscenaVector(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  const visibles = props.capitulo === "traza" ? 2 * COLUMNAS : MEMORIA;
  const nuevoLibre = (sinCopiar: boolean): Opciones => ({
    capacidad: 2,
    valores: [3, 1],
    otros: [{ base: 2, valores: ["x"] }],
    compacto: true,
    sinCopiar,
  });
  let vector = new Vector(nuevoLibre(false));
  const inicial = (): PasoEscena[] =>
    props.capitulo === "libre"
      ? [
          vector.inicio(
            "Longitud 2 y capacidad 2, con otro dato justo detrás. El próximo agregar lo muda.",
          ),
        ]
      : pasosDe(props.capitulo);

  let raiz: HTMLDivElement | undefined;
  const [angosto, setAngosto] = createSignal(false);
  const [entrada, setEntrada] = createSignal("");
  const [error, setError] = createSignal("");
  const [conError, setConError] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [viajes, setViajes] = createSignal<readonly Vuelo[]>([]);

  const r = usarRecorrido<PasoEscena>({
    raiz: () => raiz,
    inicial,
    libre,
    tiempo: 1200,
  });
  const foto = () =>
    (r.espera() ? r.pasos()[r.i() - 1] : r.paso())?.foto ?? r.paso().foto;
  const ancho = () => (angosto() ? ANGOSTO : ANCHO);
  const tocando = () => {
    const p = r.espera();
    return Boolean(p && !p.opciones);
  };

  const enVivo = (c: number) => {
    const f = foto();
    return f.base !== null && c >= f.base && c < f.base + f.longitud;
  };
  const conFoco = (c: number) => !r.espera() && r.paso().foco?.includes(c);
  const enPeligro = (c: number) => !r.espera() && r.paso().peligro?.includes(c);
  const aterrizan = createMemo(() => new Set(viajes().map((v) => v.a)));

  createEffect(
    () => ({ i: r.i(), vuelos: r.paso().vuelos }),
    ({ i, vuelos }, antes) => {
      setViajes(vuelos && !reducido() && (antes?.i ?? -1) < i ? vuelos : []);
    },
  );

  const lectura = (que: "referencia" | "indice") => {
    const hasta = r.espera() ? r.i() - 1 : r.i();
    for (let k = hasta; k >= 0; k--) {
      const l = r.pasos()[k]?.lectura;
      if (l && que in l) return l[que] ?? "basura";
    }
    return undefined;
  };

  const lograr = (id: string) => {
    setLogrados((s) => (s.has(id) ? s : new Set([...s, id])));
  };
  const revisarRetos = (nuevos: readonly Paso[]) => {
    if (nuevos.some((p) => p.fase === "copia" && p.vuelos?.length))
      lograr("copia");
    const ultimo = nuevos.at(-1)!;
    if (ultimo.foto.referencias[0]?.colgando) lograr("colgar");
    const leyo = nuevos.find((p) => p.lectura && "referencia" in p.lectura);
    if (
      leyo &&
      leyo.foto.referencias[0]?.colgando &&
      leyo.foto.celdas[leyo.foto.referencias[0].celda]?.bloque !== null
    )
      lograr("ajena");
    if (
      nuevos.some((p) => p.fase === "sin-memoria") &&
      ultimo.foto.base !== null
    )
      lograr("agotar");
    if (nuevos.some((p) => p.lectura?.indice === null)) lograr("basura");
  };
  const operar = (o: Operacion) => {
    const nuevos = vector.ejecutar(o);
    r.agregar(nuevos);
    revisarRetos(nuevos);
  };
  const enviar = () => {
    const valor = leerValor(entrada());
    if (valor === undefined) {
      setError("Escribe un entero de hasta 3 cifras.");
      return;
    }
    setError("");
    setEntrada("");
    operar({ op: "agregar", valor });
  };
  const reiniciar = (sinCopiar = conError()) => {
    if (libre) vector = new Vector(nuevoLibre(sinCopiar));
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

  const lineas = () => {
    const p = r.paso();
    const tipo: Codigo =
      p.codigo ??
      (p.op === "referencia" || p.op?.startsWith("leer") || p.op === "otro"
        ? "trampa"
        : "agregar");
    return CODIGO[tipo].map((l) => ({
      texto: l.texto,
      activa:
        !r.espera() &&
        (l.ops ? l.ops.includes(p.op ?? "") : l.fases?.includes(p.fase)),
    }));
  };

  const banderaDe = (celda: number | null | undefined, derecha: boolean) => {
    if (celda === null || celda === undefined) return undefined;
    const l = lugar(celda, ancho());
    return { x: l.x + (derecha ? l.w - 24 : 0), y: l.y - BANDERA };
  };
  const referencia = () => foto().referencias[0];

  const tonoCelda = (c: number) => {
    if (enPeligro(c)) return "fill-destructive/15 stroke-destructive";
    if (conFoco(c)) return "";
    const celda = foto().celdas[c]!;
    if (celda.bloque === null) return "fill-none stroke-border";
    if (foto().bloques.find((b) => b.id === celda.bloque)?.tipo === "otro")
      return "fill-muted stroke-border";
    return enVivo(c) ? "fill-card stroke-border" : "";
  };

  const cuentaLibre = createMemo(
    () => foto().celdas.filter((c) => c.bloque === null).length,
  );

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-4 gap-1.5 sm:gap-2">
        <Estacion
          nombre="v.datos"
          valor={
            foto().base === null ? "nada" : String(direccion(foto().base!))
          }
          activa={r.paso().fase === "referencia"}
        />
        <Estacion
          nombre="longitud"
          valor={String(foto().longitud)}
          activa={r.paso().fase === "escribe" || r.paso().fase === "quita"}
        />
        <Estacion
          nombre="capacidad"
          valor={String(foto().capacidad)}
          activa={
            r.paso().fase === "referencia" || r.paso().fase === "extiende"
          }
        />
        <Estacion
          nombre="copias"
          valor={String(foto().copias)}
          activa={r.paso().fase === "copia"}
        />
      </div>

      <Show when={libre}>
        <div class="flex flex-col gap-2">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              enviar();
            }}
          >
            <label class="flex w-24 flex-col gap-1 type-caption">
              Valor
              <input
                class={CAMPO}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                inputmode="numeric"
                maxlength={4}
                autocomplete="off"
                placeholder="42"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              Agregar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar({ op: "quitar" })}
            >
              Quitar
            </button>
          </form>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class={BOTON}
              onClick={() => operar({ op: "referencia", i: 0 })}
            >
              r ← referencia a v[0]
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar({ op: "leer-referencia" })}
            >
              Leer r
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar({ op: "leer-indice", i: 0 })}
            >
              Leer v[0]
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar({ op: "otro", valor: 77 })}
            >
              Otro dato pide memoria
            </button>
          </div>
        </div>
      </Show>

      <svg
        role="group"
        aria-label={`Memoria de ${MEMORIA} celdas. Vector con ${foto().longitud} valores y capacidad ${foto().capacidad}${foto().base === null ? ", perdido" : `, desde la celda ${direccion(foto().base!)}`}. ${cuentaLibre()} celdas libres.`}
        viewBox={`0 0 ${ancho()} ${(visibles / COLUMNAS) * PASO_FILA}`}
        class="h-auto w-full text-foreground"
      >
        <For each={Array.from({ length: visibles }, (_, c) => c)}>
          {(c) => {
            const caja = () => lugar(c, ancho());
            const elegir = () => {
              if (tocando()) r.responder(c);
            };
            const valor = () => {
              const v = foto().celdas[c]!.valor;
              if (v !== null) return String(v);
              return enVivo(c) ? "?" : "";
            };
            return (
              <g
                role={tocando() ? "button" : undefined}
                tabindex={tocando() ? 0 : undefined}
                aria-label={
                  tocando()
                    ? `Celda ${direccion(c)}${valor() ? `, con ${valor()}` : ""}`
                    : undefined
                }
                onClick={elegir}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    elegir();
                  }
                }}
                class={tocando() ? "cursor-pointer focus-ring" : undefined}
              >
                <rect
                  x={caja().x}
                  y={caja().y}
                  width={caja().w}
                  height={CELDA_ALTO}
                  rx="9"
                  stroke-width="1.5"
                  stroke-dasharray={
                    foto().celdas[c]!.bloque === null ? "4 4" : undefined
                  }
                  data-foco={conFoco(c) ? "" : undefined}
                  data-elegible={tocando() ? "" : undefined}
                  class={[
                    "escena-cubeta transition-colors duration-200",
                    tonoCelda(c),
                  ]}
                />
                <text
                  x={caja().x + caja().w / 2}
                  y={caja().y + CELDA_ALTO / 2 - 6}
                  text-anchor="middle"
                  dominant-baseline="central"
                  opacity={aterrizan().has(c) ? 0 : 1}
                  class={[
                    "font-mono text-[19px] font-semibold",
                    foto().celdas[c]!.bloque === null
                      ? "fill-muted-foreground"
                      : valor() === "?"
                        ? "fill-destructive"
                        : "fill-foreground",
                  ]}
                >
                  {valor()}
                </text>
                <text
                  x={caja().x + caja().w / 2}
                  y={caja().y + CELDA_ALTO - 10}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {direccion(c)}
                </text>
              </g>
            );
          }}
        </For>

        <For each={foto().bloques}>
          {(b) => (
            <For each={tramosDe(b.base, b.tam)}>
              {(t, k) => {
                const a = () => lugar(t.base, ancho());
                const w = () => (ancho() / COLUMNAS) * t.tam - 4;
                const y = () => a().y + CELDA_ALTO + 6;
                const rotulo = () => {
                  if (k() > 0) return "";
                  if (b.tipo === "liberado")
                    return w() < 90 ? "libre" : `${b.nombre} liberado`;
                  if (b.tipo === "otro")
                    return w() < 80 ? "otro" : "otros datos";
                  return w() < 60 ? b.nombre.slice(-1) : b.nombre;
                };
                return (
                  <g
                    class={
                      b.tipo === "liberado"
                        ? "text-muted-foreground"
                        : "text-foreground"
                    }
                  >
                    <path
                      d={`M${a().x} ${y()} v3 h${w()} v-3`}
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-dasharray={
                        b.tipo === "liberado" ? "4 3" : undefined
                      }
                    />
                    <text
                      x={a().x}
                      y={y() + 15}
                      class="fill-current text-[13px]"
                    >
                      {rotulo()}
                    </text>
                  </g>
                );
              }}
            </For>
          )}
        </For>

        <For each={viajes()}>
          {(v, k) => (
            <Viajero
              vuelo={v}
              ancho={ancho()}
              demora={k() * 0.1}
              fin={() => {
                if (k() === viajes().length - 1) setViajes([]);
              }}
            />
          )}
        </For>

        <Bandera nombre="v" destino={() => banderaDe(foto().base, false)} />
        <Show when={referencia() && !tocando()}>
          <Bandera
            nombre="r"
            destino={() => banderaDe(referencia()?.celda, true)}
            alerta={() => referencia()?.colgando ?? false}
          />
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        v marca dónde empieza el vector.
        <Show when={referencia()}> r es una dirección guardada.</Show> Las
        celdas punteadas están libres, y guardan lo último que tuvieron.
      </p>

      <Show when={props.capitulo === "trampa" || libre}>
        <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
          <Estacion
            nombre="r lee"
            valor={String(lectura("referencia") ?? "·")}
            activa={referencia()?.colgando ?? false}
          />
          <Estacion
            nombre={`v[${libre ? 0 : "i"}] lee`}
            valor={String(lectura("indice") ?? "·")}
          />
        </div>
      </Show>

      <Show when={props.capitulo === "traza"}>
        <table class="block w-full overflow-x-auto text-left font-mono text-sm">
          <caption class="sr-only">
            Lo que hizo cada agregar: si estaba lleno, la capacidad, las copias
            y la longitud.
          </caption>
          <thead class="type-caption text-muted-foreground">
            <tr>
              <th scope="col" class="px-2 py-1 font-normal">
                agregar
              </th>
              <th scope="col" class="px-2 py-1 font-normal">
                ¿lleno?
              </th>
              <th scope="col" class="px-2 py-1 font-normal">
                capacidad
              </th>
              <th scope="col" class="px-2 py-1 font-normal">
                copias
              </th>
              <th scope="col" class="px-2 py-1 font-normal">
                longitud
              </th>
            </tr>
          </thead>
          <tbody>
            <For each={foto().registro}>
              {(f) => (
                <tr class="border-t border-border">
                  <td class="px-2 py-1">{f.valor}</td>
                  <td class="px-2 py-1">{f.lleno ? "sí" : "no"}</td>
                  <td class="px-2 py-1">{f.capacidad}</td>
                  <td class="px-2 py-1">{f.copias}</td>
                  <td class="px-2 py-1">{f.longitud}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <Show when={error()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {error()}
            </p>
          </Show>
          <label class="flex min-h-11 items-center gap-2 type-caption">
            <input
              type="checkbox"
              checked={conError()}
              onChange={(e) => {
                setConError(e.currentTarget.checked);
                reiniciar(e.currentTarget.checked);
              }}
            />
            Reservar y olvidar la copia (el error)
          </label>
          <Retos retos={RETOS} logrados={logrados()} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={() => reiniciar()} />
      </Lateral>
    </div>
  );
}
