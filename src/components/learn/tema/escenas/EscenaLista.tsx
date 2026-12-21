/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onCleanup,
  onSettled,
} from "solid-js";
import {
  CODIGO,
  guionDe,
  leerEntero,
  listaLibre,
  type Arreglo,
  type Campo,
  type Capitulo as CapituloGuion,
  type Dir,
  type Errores,
  type Foto,
  type Lista,
  type NodoFoto,
  type Paso,
} from "@lib/study/escenas/lista-enlazada";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";

export type Capitulo = CapituloGuion | "libre";

const ANCHO = 760;
const ANGOSTO = 340;
const ALTO_NODO = 46;
const TECHO = 18;
const TIRA = 98;
const MUEVE = 0.65;

interface Caja {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Plano {
  ancho: number;
  alto: number;
  cajas: ReadonlyMap<Dir, Caja>;
}

const DISPERSA: readonly (readonly [number, number])[] = [
  [6, 2],
  [-12, 26],
  [18, -4],
  [-6, 22],
  [-14, 20],
  [12, -6],
  [-16, 18],
  [8, -2],
  [12, 0],
  [-10, 24],
  [14, 2],
  [-14, 18],
];
const DISPERSA_ANGOSTA = [0, 14, 4, 12, 0, 16, 2, 14, 0, 14, 2, 12];

function plano(
  celdas: readonly Dir[],
  angosto: boolean,
  doble: boolean,
  tira: boolean,
): Plano {
  const inicio = tira ? TIRA : 0;
  const ancho = angosto ? ANGOSTO : ANCHO;
  const cajas = new Map<Dir, Caja>();
  if (celdas.length <= 8) {
    const cols = angosto ? 4 : 8;
    const w = ancho / cols - 4;
    const paso = 112;
    celdas.forEach((d, k) =>
      cajas.set(d, {
        x: (k % cols) * (w + 4) + 2,
        y: inicio + 58 + Math.floor(k / cols) * paso,
        w,
        h: ALTO_NODO,
      }),
    );
    const filas = Math.ceil(celdas.length / cols);
    return { ancho, alto: inicio + 58 + filas * paso - 20, cajas };
  }
  const cols = angosto ? 3 : 4;
  const paso = angosto ? 102 : 118;
  const col = ancho / cols;
  const w = doble ? (angosto ? 108 : 152) : angosto ? 100 : 120;
  celdas.forEach((d, k) => {
    const [dx, dy] = angosto
      ? [0, DISPERSA_ANGOSTA[k]!]
      : DISPERSA[k % DISPERSA.length]!;
    cajas.set(d, {
      x: (k % cols) * col + (col - w) / 2 + dx,
      y: inicio + TECHO + Math.floor(k / cols) * paso + dy,
      w,
      h: ALTO_NODO,
    });
  });
  const filas = Math.ceil(celdas.length / cols);
  return { ancho, alto: inicio + filas * paso + 6, cajas };
}

const campos = (doble: boolean) =>
  doble
    ? { anterior: [0, 0.32], valor: [0.32, 0.66], siguiente: [0.66, 1] }
    : { valor: [0, 0.44], siguiente: [0.44, 1], anterior: [0, 0] };

type Punto = readonly [number, number];
type Geo = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

const en = (g: Geo, t: number): Punto => {
  const u = 1 - t;
  const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [
    a * g[0] + b * g[2] + c * g[4] + d * g[6],
    a * g[1] + b * g[3] + c * g[5] + d * g[7],
  ];
};

const dentro = (p: Punto, c: Caja, m: number) =>
  p[0] > c.x - m &&
  p[0] < c.x + c.w + m &&
  p[1] > c.y - m - TECHO / 2 &&
  p[1] < c.y + c.h + m;

const salidas = (c: Caja, campo: Campo, doble: boolean): Punto[] => {
  const [a, b] = campos(doble)[campo] as [number, number];
  const medio = c.x + ((a + b) / 2) * c.w;
  const borde = campo === "siguiente" ? c.x + c.w : c.x;
  return [
    [borde, c.y + c.h / 2],
    [medio, c.y],
    [medio, c.y + c.h],
  ];
};

const entradas = (c: Caja): Punto[] => [
  [c.x, c.y + c.h / 2],
  [c.x + c.w, c.y + c.h / 2],
  [c.x + c.w / 2, c.y],
  [c.x + c.w / 2, c.y + c.h],
];

const CURVAS = [0.14, -0.14, 0.32, -0.32, 0.55, -0.55];

function ruta(
  campo: Campo,
  doble: boolean,
  de: Caja,
  a: Caja,
  otras: readonly Caja[],
  p: Plano,
): Geo {
  let mejor: Geo | undefined;
  let costo = Infinity;
  for (const s of salidas(de, campo, doble))
    for (const e of entradas(a))
      for (const k of CURVAS) {
        const [dx, dy] = [e[0] - s[0], e[1] - s[1]];
        const d = Math.hypot(dx, dy) || 1;
        const [nx, ny] = [(-dy / d) * k * d, (dx / d) * k * d];
        const g: Geo = [
          s[0],
          s[1],
          s[0] + dx / 3 + nx,
          s[1] + dy / 3 + ny,
          s[0] + (2 * dx) / 3 + nx,
          s[1] + (2 * dy) / 3 + ny,
          e[0],
          e[1],
        ];
        let c = d * 0.2 + Math.abs(k) * 30;
        for (let t = 0.05; t < 0.96; t += 0.05) {
          const q = en(g, t);
          if (q[0] < 0 || q[0] > p.ancho || q[1] > p.alto) c += 200;
          for (const o of otras) if (dentro(q, o, 5)) c += 200;
          if (dentro(q, de, -2) || dentro(q, a, -2)) c += 200;
        }
        if (c < costo) {
          costo = c;
          mejor = g;
        }
      }
  return mejor!;
}

const lazo = (c: Caja, campo: Campo, doble: boolean): Geo => {
  const [x, y] = salidas(c, campo, doble)[1]!;
  return [x, y, x + 44, y - 46, x - 70, y - 46, x - 26, y];
};

const quieta = (c: Caja, campo: Campo, doble: boolean): Geo => {
  const [x, y] = salidas(c, campo, doble)[0]!;
  return [x, y, x, y, x, y, x, y];
};

function rutas(f: Foto, p: Plano) {
  const out = new Map<string, Geo>();
  const presentes = f.nodos.filter((n) => p.cajas.has(n.dir));
  for (const n of presentes) {
    const de = p.cajas.get(n.dir)!;
    for (const campo of ["siguiente", "anterior"] as const) {
      if (campo === "anterior" && n.anterior === undefined) continue;
      const hacia = n[campo] ?? null;
      const clave = `${n.dir}:${campo}`;
      const destino = presentes.find((o) => o.dir === hacia);
      if (hacia === n.dir) out.set(clave, lazo(de, campo, f.doble));
      else if (hacia === null || !destino)
        out.set(clave, quieta(de, campo, f.doble));
      else
        out.set(
          clave,
          ruta(
            campo,
            f.doble,
            de,
            p.cajas.get(hacia)!,
            presentes
              .filter((o) => o.dir !== n.dir && o.dir !== hacia)
              .map((o) => p.cajas.get(o.dir)!),
            p,
          ),
        );
    }
  }
  return out;
}

function Flecha(props: {
  geo: () => Geo | undefined;
  clase: () => string;
  punteada: boolean;
}) {
  let grupo: SVGGElement | undefined;
  let linea: SVGPathElement | undefined;
  let punta: SVGPathElement | undefined;
  const v = { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0, h: 0 };
  let dibujada = false;

  const pintar = () => {
    if (!grupo || !linea || !punta) return;
    const largo =
      Math.hypot(v.g - v.a, v.h - v.b) + Math.hypot(v.c - v.a, v.d - v.b);
    grupo.setAttribute("opacity", largo < 3 ? "0" : "1");
    linea.setAttribute(
      "d",
      `M${v.a} ${v.b} C${v.c} ${v.d} ${v.e} ${v.f} ${v.g} ${v.h}`,
    );
    const [dx, dy] =
      Math.hypot(v.g - v.e, v.h - v.f) > 1
        ? [v.g - v.e, v.h - v.f]
        : [v.g - v.a, v.h - v.b];
    punta.setAttribute(
      "transform",
      `translate(${v.g} ${v.h}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`,
    );
  };

  const fijar = (g: Geo) => {
    [v.a, v.b, v.c, v.d, v.e, v.f, v.g, v.h] = g;
    pintar();
  };

  createEffect(
    () => props.geo(),
    (g) => {
      gsap.killTweensOf(v);
      if (!g) {
        dibujada = false;
        grupo?.setAttribute("opacity", "0");
        return;
      }
      if (!dibujada || reducido()) {
        dibujada = true;
        return fijar(g);
      }
      const [a, b, c, d, e, f, g2, h] = g;
      gsap.to(v, {
        a,
        b,
        c,
        d,
        e,
        f,
        g: g2,
        h,
        duration: MUEVE,
        ease: "power2.inOut",
        onUpdate: pintar,
      });
    },
  );
  onCleanup(() => gsap.killTweensOf(v));

  return (
    <g ref={grupo} opacity="0" class={props.clase()}>
      <path
        ref={linea}
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-dasharray={props.punteada ? "2 6" : undefined}
      />
      <path ref={punta} d="M0 0 L-10 -5 L-10 5 Z" fill="currentColor" />
    </g>
  );
}

function NodoVista(props: {
  dir: Dir;
  caja: () => Caja;
  doble: () => boolean;
  vec: () => boolean;
  nodo: () => NodoFoto | undefined;
  foco: () => boolean;
  elegible: () => boolean;
  campo: () => Campo | undefined;
  falla: () => boolean;
  tocar: () => void;
}) {
  let el: SVGGElement | undefined;
  const n = createMemo<NodoFoto | undefined>((prev) => props.nodo() ?? prev);
  const hay = () => Boolean(props.nodo());
  const c = props.caja;
  const f = () => campos(props.doble());
  const x = (t: number) => c().x + t * c().w;

  createEffect(
    () => hay(),
    (ahora, antes) => {
      if (!el) return;
      if (antes === undefined || reducido())
        return void gsap.set(el, { opacity: ahora ? 1 : 0, scale: 1 });
      if (ahora)
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.6, transformOrigin: "50% 50%" },
          { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" },
        );
      else gsap.to(el, { opacity: 0, duration: 0.35 });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));

  const estado = () => {
    const d = n();
    if (!d || !hay()) return "";
    if (d.borrado) return "liberado";
    if (d.perdido) return "perdido";
    return d.fuera ? "sale" : "";
  };
  const roto = () => estado() === "liberado" || estado() === "perdido";
  const texto = (d: Dir | null | undefined) =>
    d === null || d === undefined ? "nada" : String(d);
  const enlaceClase = (campo: Campo) => {
    const nada = (n()?.[campo] ?? null) === null;
    if (props.campo() === campo)
      return props.falla() ? "fill-destructive" : "fill-gold-text";
    return nada ? "fill-muted-foreground" : "fill-foreground";
  };
  const valor = () => String(n()?.valor ?? "");

  return (
    <g
      ref={el}
      opacity="0"
      role={props.elegible() ? "button" : undefined}
      tabindex={props.elegible() ? 0 : undefined}
      aria-label={
        props.elegible()
          ? `Nodo ${valor()} en la dirección ${props.dir}`
          : undefined
      }
      onClick={() => props.elegible() && props.tocar()}
      onKeyDown={(e) => {
        if (props.elegible() && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          props.tocar();
        }
      }}
      class={props.elegible() ? "cursor-pointer focus-ring" : undefined}
    >
      <rect
        x={c().x}
        y={c().y}
        width={c().w}
        height={c().h}
        rx="10"
        stroke-width={roto() ? 2 : 1.5}
        stroke-dasharray={roto() ? "5 4" : undefined}
        data-foco={props.foco() ? "" : undefined}
        data-elegible={props.elegible() ? "" : undefined}
        class={[
          "escena-cubeta transition-colors duration-200",
          roto()
            ? "fill-destructive/10 stroke-destructive"
            : n()?.centinela
              ? "fill-muted"
              : "",
        ]}
      />
      <path
        d={`M${x(f().siguiente[0]!)} ${c().y} v${c().h}`}
        class="stroke-border"
      />
      <Show when={props.doble()}>
        <path
          d={`M${x(f().valor[0]!)} ${c().y} v${c().h}`}
          class="stroke-border"
        />
        <text
          x={x((f().anterior[0]! + f().anterior[1]!) / 2)}
          y={c().y + c().h / 2}
          text-anchor="middle"
          dominant-baseline="central"
          class={["font-mono text-[12px]", enlaceClase("anterior")]}
        >
          {texto(n()?.anterior)}
        </text>
      </Show>
      <text
        x={x((f().valor[0]! + f().valor[1]!) / 2)}
        y={c().y + c().h / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "font-mono font-semibold",
          valor().length > 3 ? "text-[13px]" : "text-[18px]",
          n()?.centinela ? "fill-muted-foreground" : "fill-foreground",
        ]}
      >
        {valor()}
      </text>
      <text
        x={x((f().siguiente[0]! + f().siguiente[1]!) / 2)}
        y={c().y + c().h / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={["font-mono text-[13px]", enlaceClase("siguiente")]}
      >
        {texto(n()?.siguiente)}
      </text>
      <text
        x={c().x + 2}
        y={c().y - 5}
        class="fill-muted-foreground font-mono text-[12px]"
      >
        {props.vec() ? `[${props.dir}]` : props.dir}
      </text>
      <text
        x={c().x + c().w - 2}
        y={c().y - 5}
        text-anchor="end"
        class={[
          "text-[12px] font-semibold",
          roto() ? "fill-destructive" : "fill-muted-foreground",
        ]}
      >
        {estado()}
      </text>
    </g>
  );
}

const PILDORA = 20;
const anchoPildora = (nombre: string) => 10 + nombre.length * 7.3;

function Marca(props: {
  nombre: string;
  destino: () => { x: number; y: number } | undefined;
  alerta: () => boolean;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (!d) return void gsap.set(el, { opacity: 0 });
      if (!antes || reducido()) gsap.set(el, { x: d.x, y: d.y, opacity: 1 });
      else
        gsap.to(el, {
          x: d.x,
          y: d.y,
          opacity: 1,
          duration: 0.55,
          ease: "power2.inOut",
        });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const w = anchoPildora(props.nombre);
  const tono = () => (props.alerta() ? "fill-destructive" : "fill-foreground");
  return (
    <g ref={el} opacity="0">
      <path
        d={`M${w / 2 - 5} 0 L${w / 2} -5 L${w / 2 + 5} 0 Z`}
        class={tono()}
      />
      <rect width={w} height={PILDORA - 2} rx="6" class={tono()} />
      <text
        x={w / 2}
        y={(PILDORA - 2) / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-background font-mono text-[12px] font-semibold"
      >
        {props.nombre}
      </text>
    </g>
  );
}

function Tira(props: {
  arreglo: () => Arreglo;
  antes: () => Arreglo | undefined;
  angosto: () => boolean;
  foco: () => number | undefined;
}) {
  const textos: SVGTextElement[] = [];
  const CELDA_ALTO = 40;
  const y = 22;
  const w = () => (props.angosto() ? 58 : 66);
  const indices = createMemo(() => props.arreglo().valores.map((_, k) => k));
  createEffect(
    () => ({ a: props.arreglo(), b: props.antes(), ancho: w() }),
    ({ a, b, ancho }, previo) => {
      if (previo && previo.a === a) return;
      const k = a.foco;
      if (k === undefined || k < 1 || !b || reducido()) return;
      if (b.valores[k - 1] !== a.valores[k] || a.valores[k] === null) return;
      gsap.fromTo(
        textos[k]!,
        { x: -ancho },
        { x: 0, duration: 0.5, ease: "power2.inOut" },
      );
    },
  );
  return (
    <g>
      <text x="2" y="12" class="fill-muted-foreground text-[13px]">
        En un array: seguidos
      </text>
      <For each={indices()}>
        {(k) => {
          const cx = () => k * w() + w() / 2;
          const valor = () => props.arreglo().valores[k];
          const dir = () =>
            props.arreglo().base + k * (props.arreglo().ancho ?? 8);
          return (
            <g>
              <rect
                x={k * w() + 1}
                y={y}
                width={w() - 2}
                height={CELDA_ALTO}
                rx="8"
                stroke-width="1.5"
                stroke-dasharray={valor() === null ? "4 4" : undefined}
                data-foco={props.foco() === k ? "" : undefined}
                class={[
                  "escena-cubeta transition-colors duration-200",
                  valor() === null ? "fill-none stroke-border" : "",
                ]}
              />
              <text
                ref={(el) => (textos[k] = el)}
                x={cx()}
                y={y + CELDA_ALTO / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[18px] font-semibold"
              >
                {valor() ?? ""}
              </text>
              <text
                x={cx()}
                y={y + CELDA_ALTO + 14}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {dir()}
              </text>
            </g>
          );
        }}
      </For>
      <text x="2" y={TIRA - 4} class="fill-muted-foreground text-[13px]">
        En una lista: sueltos
      </text>
    </g>
  );
}

function Estacion(props: { nombre: string; valor: string; activa?: boolean }) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-18 flex-auto flex-col gap-0.5 rounded-2xl px-2.5 py-1.5 sm:px-3.5"
    >
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <span class="font-mono text-sm font-semibold sm:text-base">
        {props.valor}
      </span>
    </div>
  );
}

const INTERRUPTORES: Partial<
  Record<Capitulo, readonly { clave: keyof Errores; texto: string }[]>
> = {
  insertar: [
    {
      clave: "primeroAnterior",
      texto: "Cambiar primero el enlace del anterior (el error)",
    },
  ],
  cola: [
    { clave: "olvidarAvance", texto: "Enganchar y olvidar mover la cola" },
    { clave: "olvidarEnganche", texto: "Mover la cola y olvidar enganchar" },
  ],
  traza: [
    {
      clave: "olvidarCola",
      texto: "Olvidar la cola al quitar el único nodo (el error)",
    },
  ],
  libre: [
    {
      clave: "primeroAnterior",
      texto: "Insertar con los enlaces en el orden equivocado",
    },
    { clave: "olvidarCola", texto: "Olvidar la cola al quitar el único nodo" },
  ],
};

const RETOS = [
  { id: "tres", texto: "Construye una lista de tres valores o más." },
  { id: "medio", texto: "Toca un nodo con otro detrás e inserta tras él." },
  { id: "invertir", texto: "Invierte una lista de tres valores o más." },
  {
    id: "vaciar",
    texto: "Vacía la lista: cabeza y cola deben quedar en nada.",
  },
  { id: "perder", texto: "Con un error activo, pierde un nodo." },
  { id: "colgar", texto: "Deja la cola apuntando a un nodo liberado." },
] as const;

const LEYENDA: Partial<Record<Capitulo, string>> = {
  intrusiva:
    "Flecha continua: cola de listos. Flecha punteada: lista de relojes.",
  indices:
    "Cada caja es una casilla del Vec, y los enlaces son sus posiciones.",
};

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export default function EscenaLista(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  const [errores, setErrores] = createSignal<Errores>({});
  let lista: Lista;
  const armar = (): readonly Paso[] => {
    const g =
      props.capitulo === "libre"
        ? listaLibre(errores())
        : guionDe(props.capitulo, errores());
    lista = g.lista;
    return g.pasos;
  };

  let raiz: HTMLDivElement | undefined;
  const [angosto, setAngosto] = createSignal(false);
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [elegido, setElegido] = createSignal<Dir>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const r = usarRecorrido<Paso>({
    raiz: () => raiz,
    inicial: armar,
    libre,
    tiempo: libre ? 1000 : 1400,
  });

  const foto = () => r.paso().foto;
  const mapa = createMemo(() =>
    plano(foto().celdas, angosto(), foto().doble, Boolean(foto().arreglo)),
  );
  const flechas = createMemo(() => rutas(foto(), mapa()));
  const vec = () => foto().celdas.length <= 8;
  const nodoEn = (d: Dir) => foto().nodos.find((n) => n.dir === d);
  const tocando = () => {
    const p = r.espera();
    return Boolean(p && !p.opciones);
  };
  const ciega = () => Boolean(r.espera() && r.paso().predice?.ciega);

  const conFoco = (d: Dir) =>
    (!r.espera() && r.paso().foco === d) || elegido() === d;

  const anterior = () => r.pasos()[r.i() - 1]?.foto.arreglo;

  const nombres = createMemo(() => [
    ...new Set(r.pasos().flatMap((p) => Object.keys(p.foto.refs))),
  ]);
  const cuentas = createMemo(() => [
    ...new Set(r.pasos().flatMap((p) => p.cuentas?.map((c) => c.nombre) ?? [])),
  ]);

  const marcas = createMemo(() => {
    const f = foto();
    const m = mapa();
    const lugares = new Map<string, { x: number; y: number }>();
    if (ciega()) return lugares;
    const grupos = new Map<Dir, string[]>();
    for (const [nombre, d] of Object.entries(f.refs))
      if (d !== null && m.cajas.has(d) && f.nodos.some((n) => n.dir === d))
        grupos.set(d, [...(grupos.get(d) ?? []), nombre]);
    const col = m.ancho / (angosto() ? 3 : 4);
    for (const [d, grupo] of grupos) {
      const c = m.cajas.get(d)!;
      const filas: string[][] = [[]];
      let ocupado = 0;
      for (const nombre of grupo) {
        const w = anchoPildora(nombre) + 4;
        if (ocupado + w > col && ocupado > 0) {
          filas.push([]);
          ocupado = 0;
        }
        filas.at(-1)!.push(nombre);
        ocupado += w;
      }
      filas.forEach((fila, k) => {
        const total = fila.reduce((s, n) => s + anchoPildora(n) + 4, -4);
        let x = c.x + c.w / 2 - total / 2;
        x = Math.max(2, Math.min(x, m.ancho - total - 2));
        for (const nombre of fila) {
          lugares.set(nombre, { x, y: c.y + c.h + 7 + k * PILDORA });
          x += anchoPildora(nombre) + 4;
        }
      });
    }
    return lugares;
  });

  const claseFlecha = (d: Dir, campo: Campo) => () => {
    const p = r.paso();
    if (!r.espera() && p.enlace?.dir === d && p.enlace.campo === campo)
      return p.falla ? "text-destructive" : "text-gold-text";
    const n = nodoEn(d);
    if (n?.perdido || n?.borrado) return "text-destructive";
    return n?.fuera ? "text-muted-foreground" : "text-foreground";
  };

  const lograr = (...ids: string[]) => {
    setLogrados((s) => {
      const nuevos = ids.filter((id) => !s.has(id));
      return nuevos.length ? new Set([...s, ...nuevos]) : s;
    });
  };
  const revisarRetos = (hizo: string, habia: number, antes: Dir | null) => {
    const f = lista.foto();
    const largo = lista.valores().length;
    const siguio = antes !== null && nodoDe(f, antes)?.siguiente !== null;
    if (largo >= 3) lograr("tres");
    if (hizo === "tras" && siguio) lograr("medio");
    if (hizo === "invertir" && habia >= 3) lograr("invertir");
    if (habia > 0 && largo === 0 && f.refs.cola === null) lograr("vaciar");
    if (f.nodos.some((n) => n.perdido)) lograr("perder");
    if (nodoDe(f, f.refs.cola ?? null)?.borrado) lograr("colgar");
  };
  const operar = (hizo: string, f: () => readonly Paso[]) => {
    const habia = lista.valores().length;
    const antes = elegido() ?? null;
    r.agregar(f());
    revisarRetos(hizo, habia, antes);
    const queda = elegido();
    if (queda !== undefined && !nodoDe(lista.foto(), queda)) setElegido();
  };
  const conValor = (f: (x: number) => void) => {
    const x = leerEntero(entrada());
    if (x === undefined)
      return setAviso("Escribe un entero de hasta 4 cifras.");
    setAviso("");
    setEntrada("");
    f(x);
  };
  const invertir = () =>
    operar("invertir", () =>
      lista.encuentro() === null
        ? lista.invertir()
        : [
            lista.paso(
              "invertir",
              "Los enlaces de esta lista forman un ciclo: invertirla no terminaría nunca.",
              { falla: true },
            ),
          ],
    );
  const tocar = (d: Dir) => {
    if (tocando()) r.responder(d);
    else if (libre) setElegido(elegido() === d ? undefined : d);
  };
  const reiniciar = () => {
    setElegido();
    r.poner(armar());
  };
  const cambiarError = (clave: keyof Errores, activo: boolean) => {
    const e = libre
      ? { ...errores(), [clave]: activo }
      : activo
        ? { [clave]: true }
        : {};
    setErrores(e);
    flush();
    if (libre) lista.errores = e;
    else reiniciar();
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
    const codigo = CODIGO[p.bloque];
    const activa =
      r.espera() || !p.linea
        ? -1
        : codigo.findIndex((l) => l.includes(p.linea!));
    return codigo.map((texto, k) => ({ texto, activa: k === activa }));
  };

  const resumen = () => {
    const f = foto();
    const nodos = f.nodos
      .map((n) =>
        ciega()
          ? `${n.valor} en ${n.dir}`
          : `${n.valor} en ${n.dir}, enlaza a ${n.siguiente ?? "nada"}${n.perdido ? ", perdido" : ""}`,
      )
      .join("; ");
    const refs = Object.entries(f.refs)
      .map(([k, v]) => `${k} vale ${v ?? "nada"}`)
      .join(", ");
    return `Memoria de ${f.celdas.length} sitios. ${nodos || "Sin nodos"}. ${refs}.`;
  };

  const ultimo = () => r.i() === r.pasos().length - 1;
  const interruptores = INTERRUPTORES[props.capitulo] ?? [];

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap gap-1.5 sm:gap-2">
        <For each={nombres()}>
          {(nombre) => (
            <Estacion
              nombre={nombre}
              valor={
                nombre in foto().refs
                  ? String(foto().refs[nombre] ?? "nada")
                  : "·"
              }
            />
          )}
        </For>
        <For each={cuentas()}>
          {(nombre) => {
            const c = () => r.paso().cuentas?.find((k) => k.nombre === nombre);
            return (
              <Estacion
                nombre={nombre}
                valor={c()?.valor ?? "·"}
                activa={Boolean(c()?.activa)}
              />
            );
          }}
        </For>
      </div>

      <svg
        role="group"
        aria-label={resumen()}
        viewBox={`0 0 ${mapa().ancho} ${mapa().alto}`}
        class="h-auto w-full text-foreground"
      >
        <For each={foto().celdas}>
          {(d) => {
            const c = () => mapa().cajas.get(d)!;
            return (
              <g opacity={nodoEn(d) ? 0 : 1} class="transition-opacity">
                <rect
                  x={c().x}
                  y={c().y}
                  width={c().w}
                  height={c().h}
                  rx="10"
                  fill="none"
                  stroke-dasharray="3 6"
                  class="stroke-border"
                />
                <text
                  x={c().x + c().w / 2}
                  y={c().y + c().h / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {vec() ? `[${d}]` : d}
                </text>
              </g>
            );
          }}
        </For>

        <Show when={foto().arreglo}>
          <Tira
            arreglo={() => foto().arreglo!}
            antes={anterior}
            angosto={angosto}
            foco={() => (r.espera() ? undefined : foto().arreglo?.foco)}
          />
        </Show>

        <g opacity={ciega() ? 0 : 1} class="transition-opacity duration-200">
          <For each={foto().celdas}>
            {(d) => (
              <>
                <Flecha
                  geo={() => flechas().get(`${d}:siguiente`)}
                  clase={claseFlecha(d, "siguiente")}
                  punteada={false}
                />
                <Flecha
                  geo={() => flechas().get(`${d}:anterior`)}
                  clase={claseFlecha(d, "anterior")}
                  punteada={true}
                />
              </>
            )}
          </For>
        </g>

        <For each={foto().celdas}>
          {(d) => (
            <NodoVista
              dir={d}
              caja={() => mapa().cajas.get(d)!}
              doble={() => foto().doble}
              vec={vec}
              nodo={() => nodoEn(d)}
              foco={() => conFoco(d)}
              elegible={() =>
                Boolean(nodoEn(d)) && (tocando() || (libre && !r.espera()))
              }
              campo={() =>
                !r.espera() && r.paso().enlace?.dir === d
                  ? r.paso().enlace?.campo
                  : undefined
              }
              falla={() => Boolean(r.paso().falla)}
              tocar={() => tocar(d)}
            />
          )}
        </For>

        <For each={nombres()}>
          {(nombre) => (
            <Marca
              nombre={nombre}
              destino={() => marcas().get(nombre)}
              alerta={() => {
                const d = foto().refs[nombre];
                return Boolean(
                  d !== null && d !== undefined && nodoEn(d)?.borrado,
                );
              }}
            />
          )}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        <Show when={r.paso().falla && !r.espera()}>
          <span class="font-semibold text-destructive">
            Fallo del programa.{" "}
          </span>
        </Show>
        {LEYENDA[props.capitulo] ??
          (foto().doble
            ? "Izquierda: enlace al anterior, con flecha punteada. Centro: valor. Derecha: enlace al siguiente."
            : "Cada caja es un nodo: su valor y su enlace. Los recuadros punteados son sitios libres de la memoria.")}
      </p>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              conValor((x) => operar("final", () => lista.alFinal(x)));
            }}
          >
            <label class="flex w-24 flex-col gap-1 type-caption">
              Valor
              <input
                class={CAMPO}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                inputmode="numeric"
                maxlength={5}
                autocomplete="off"
                placeholder="42"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              Al final
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() =>
                conValor((x) => operar("inicio", () => lista.alInicio(x)))
              }
            >
              Al inicio
            </button>
            <button
              type="button"
              class={BOTON}
              disabled={elegido() === undefined}
              onClick={() =>
                conValor((x) =>
                  operar("tras", () => lista.insertarTras(elegido()!, x)),
                )
              }
            >
              Tras el nodo tocado
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() =>
                conValor((x) => operar("borrar", () => lista.borrarValor(x)))
              }
            >
              Borrar valor
            </button>
          </form>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class={BOTON}
              onClick={() => operar("quitar", () => lista.quitarInicio())}
            >
              Quitar el primero
            </button>
            <button type="button" class={BOTON} onClick={invertir}>
              Invertir
            </button>
          </div>
          <Show when={aviso()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {aviso()}
            </p>
          </Show>
          <Retos retos={RETOS} logrados={logrados()} />
        </div>
      </Show>

      <Show
        when={
          interruptores.length &&
          (libre || ultimo() || Object.values(errores()).some(Boolean))
        }
      >
        <div class="flex flex-col">
          <For each={interruptores}>
            {(o) => (
              <label class="flex min-h-11 items-center gap-2 type-caption">
                <input
                  type="checkbox"
                  checked={Boolean(errores()[o.clave])}
                  onChange={(e) =>
                    cambiarError(o.clave, e.currentTarget.checked)
                  }
                />
                {o.texto}
              </label>
            )}
          </For>
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}

const nodoDe = (f: Foto, d: Dir | null) => f.nodos.find((n) => n.dir === d);
