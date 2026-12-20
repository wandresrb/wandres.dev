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
  untrack,
} from "solid-js";
import {
  CAB,
  FIN,
  enlace,
  type EntradaFoto,
  type Foto,
  type NodoFoto,
} from "@lib/study/escenas/cache-lru";
import type { PasoClase } from "@lib/study/escenas/cache-lru-guiones";
import type { Clave } from "@lib/study/escenas/tabla-hash";
import { reducido } from "./comun";

const MUEVE = 0.55;

interface Caja {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Ruta = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

const cx = (c: Caja) => c.x + c.w / 2;
const cy = (c: Caja) => c.y + c.h / 2;

interface Plano {
  ancho: number;
  alto: number;
  angosto: boolean;
  nodo: (fila: number, suelto: boolean) => Caja;
  casilla: (i: number) => Caja;
  muerto: (i: number) => Caja;
  filas: number;
}

function plano(
  foto: Foto,
  angosto: boolean,
  soloOrden: boolean,
  compacto: boolean,
): Plano {
  const casillas = Math.max(
    foto.capacidad,
    ...foto.tabla.map((e) => e.casilla + 1),
  );
  const filas = Math.max(foto.capacidad, foto.orden.length) + 2;
  if (angosto) {
    const paso = 62;
    const alturaNodo = 44;
    const filasTabla = soloOrden ? 0 : casillas;
    const y = (i: number) => 22 + i * paso;
    const listaX = soloOrden ? 100 : 170;
    return {
      angosto,
      ancho: 340,
      alto: y(Math.max(filas, filasTabla + 1)) + 6,
      filas,
      nodo: (fila, suelto) => ({
        x: suelto ? 240 : listaX,
        y: y(fila),
        w: 96,
        h: alturaNodo,
      }),
      casilla: (i) => ({ x: 0, y: y(i + 1), w: 76, h: alturaNodo }),
      muerto: (i) => ({ x: 92, y: y(i + 1), w: 58, h: alturaNodo }),
    };
  }
  const ancho = 760;
  const celda = ancho / filas;
  const w = Math.min(104, celda - 34);
  const yLista = soloOrden ? 34 : compacto ? 250 : 330;
  const celdaTabla = Math.min(110, (ancho - 12) / casillas);
  const xTabla = (ancho - celdaTabla * casillas) / 2;
  return {
    angosto,
    ancho,
    alto: yLista + 112,
    filas,
    nodo: (fila, suelto) => ({
      x: fila * celda + (celda - w) / 2,
      y: suelto ? yLista - 92 : yLista,
      w,
      h: 68,
    }),
    casilla: (i) => ({
      x: xTabla + i * celdaTabla + 6,
      y: 30,
      w: celdaTabla - 12,
      h: 56,
    }),
    muerto: (i) => ({
      x: xTabla + i * celdaTabla + 6,
      y: 134,
      w: celdaTabla - 12,
      h: 60,
    }),
  };
}

function rutaPuntero(
  de: Caja,
  a: Caja,
  campo: "ant" | "sig",
  angosto: boolean,
): Ruta {
  const carril = (campo === "sig" ? -1 : 1) * (angosto ? 20 : 15);
  if (angosto) {
    const dir = cy(a) >= cy(de) ? 1 : -1;
    const x0 = cx(de) + carril;
    const x1 = cx(a) + carril;
    const y0 = cy(de) + (dir * de.h) / 2;
    const y1 = cy(a) - (dir * a.h) / 2;
    const d = Math.max(8, Math.abs(y1 - y0) * 0.4);
    return [x0, y0, x0, y0 + dir * d, x1, y1 - dir * d, x1, y1];
  }
  const dir = cx(a) >= cx(de) ? 1 : -1;
  const y0 = cy(de) + carril;
  const y1 = cy(a) + carril;
  const x0 = cx(de) + (dir * de.w) / 2;
  const x1 = cx(a) - (dir * a.w) / 2;
  const d = Math.max(8, Math.abs(x1 - x0) * 0.4);
  return [x0, y0, x0 + dir * d, y0, x1 - dir * d, y1, x1, y1];
}

function rutaEntrada(de: Caja, a: Caja, angosto: boolean): Ruta {
  if (angosto) {
    const x0 = de.x + de.w;
    const y0 = cy(de);
    const x1 = a.x;
    const y1 = cy(a);
    const d = Math.max(10, (x1 - x0) * 0.5);
    return [x0, y0, x0 + d, y0, x1 - d, y1, x1, y1];
  }
  const x0 = cx(de);
  const y0 = de.y + de.h;
  const x1 = cx(a);
  const y1 = a.y;
  const d = Math.max(10, (y1 - y0) * 0.5);
  return [x0, y0, x0, y0 + d, x1, y1 - d, x1, y1];
}

function Flecha(props: {
  ruta: () => Ruta | undefined;
  clase: () => string;
  punteada?: boolean;
  fina?: boolean;
}) {
  let grupo: SVGGElement | undefined;
  let linea: SVGPathElement | undefined;
  let punta: SVGPathElement | undefined;
  const v = { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0, h: 0 };
  let dibujada = false;

  const pintar = () => {
    if (!linea || !punta) return;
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
  const fijar = (r: Ruta) => {
    [v.a, v.b, v.c, v.d, v.e, v.f, v.g, v.h] = r;
    pintar();
  };

  createEffect(
    () => props.ruta()?.join(" "),
    () => {
      const r = untrack(() => props.ruta());
      gsap.killTweensOf(v);
      grupo?.setAttribute("opacity", r ? "1" : "0");
      if (!r) {
        dibujada = false;
        return;
      }
      if (!dibujada || reducido()) {
        dibujada = true;
        return fijar(r);
      }
      const [a, b, c, d, e, f, g, h] = r;
      gsap.to(v, {
        a,
        b,
        c,
        d,
        e,
        f,
        g,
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
        stroke-width={props.fina ? "1.5" : "2"}
        stroke-linecap="round"
        stroke-dasharray={props.punteada ? "2 5" : undefined}
      />
      <path ref={punta} d="M0 0 L-8 -4 L-8 4 Z" fill="currentColor" />
    </g>
  );
}

type Tono = "normal" | "foco" | "muerto";

function NodoVista(props: {
  n: () => NodoFoto | undefined;
  rotulo?: string;
  caja: () => Caja | undefined;
  tono: () => Tono;
  centinela?: boolean;
  tocar?: (() => (() => void) | undefined) | undefined;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => props.caja(),
    (c, antes) => {
      if (!el || !c) return;
      if (!antes || reducido()) {
        gsap.set(el, { x: c.x, y: c.y, opacity: 1 });
        if (!antes && !reducido() && !props.centinela)
          gsap.fromTo(
            el,
            { opacity: 0, y: c.y - 26 },
            { opacity: 1, y: c.y, duration: 0.4, ease: "power3.out" },
          );
        return;
      }
      gsap.to(el, {
        x: c.x,
        y: c.y,
        opacity: 1,
        duration: MUEVE,
        ease: "power2.inOut",
        overwrite: true,
      });
    },
  );
  onCleanup(() => gsap.killTweensOf(el ?? {}));
  const w = () => props.caja()?.w ?? 80;
  const h = () => props.caja()?.h ?? 50;
  const texto = () => props.rotulo ?? String(props.n()?.clave ?? "");
  const letra = () =>
    Math.min(
      20,
      Math.max(10, (w() - 8) / (Math.max(1, texto().length) * 0.62)),
    );
  const accion = () => props.tocar?.();
  const estilo = () =>
    ({
      normal: "fill-card stroke-border",
      foco: "fill-gold/25 stroke-gold",
      muerto: "fill-destructive/15 stroke-destructive",
    })[props.tono()];
  return (
    <g
      ref={el}
      role={accion() ? "button" : undefined}
      tabindex={accion() ? 0 : undefined}
      aria-label={accion() ? `Nodo ${texto()}` : undefined}
      onClick={() => accion()?.()}
      onKeyDown={(e) => {
        if (accion() && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          accion()?.();
        }
      }}
      class={accion() ? "cursor-pointer focus-ring" : undefined}
    >
      <rect
        width={w()}
        height={h()}
        rx="10"
        stroke-width={accion() ? 2 : 1.5}
        stroke-dasharray={
          props.centinela || props.tono() === "muerto" ? "5 4" : undefined
        }
        class={[
          "transition-colors duration-200",
          props.centinela
            ? "escena-cubeta"
            : accion()
              ? "fill-card stroke-gold"
              : estilo(),
        ]}
      />
      <Show
        when={!props.centinela && props.n()?.valor !== ""}
        fallback={
          <text
            x={w() / 2}
            y={h() / 2}
            text-anchor="middle"
            dominant-baseline="central"
            font-size={String(props.centinela ? 14 : letra())}
            class={[
              "font-mono font-semibold",
              props.centinela ? "fill-muted-foreground" : "fill-current",
            ]}
          >
            {texto()}
          </text>
        }
      >
        <text
          x={w() / 2}
          y={h() / 2 - 9}
          text-anchor="middle"
          dominant-baseline="central"
          font-size={String(letra())}
          class="fill-current font-mono font-semibold"
        >
          {texto()}
        </text>
        <text
          x={w() / 2}
          y={h() / 2 + 12}
          text-anchor="middle"
          dominant-baseline="central"
          font-size="12"
          class="fill-muted-foreground font-mono"
        >
          {props.n()?.valor}
        </text>
      </Show>
    </g>
  );
}

function CasillaVista(props: {
  caja: () => Caja;
  entrada: () => EntradaFoto | undefined;
  foco: () => boolean;
  rota: () => boolean;
}) {
  const clave = () => String(props.entrada()?.clave ?? "");
  const letra = () =>
    Math.min(
      20,
      Math.max(10, (props.caja().w - 8) / (Math.max(1, clave().length) * 0.62)),
    );
  return (
    <g>
      <rect
        x={props.caja().x}
        y={props.caja().y}
        width={props.caja().w}
        height={props.caja().h}
        rx="10"
        stroke-width="1.5"
        stroke-dasharray={props.entrada() ? undefined : "4 4"}
        data-foco={props.foco() ? "" : undefined}
        class={[
          "escena-cubeta transition-colors duration-200",
          props.rota() ? "stroke-destructive!" : "",
        ]}
      />
      <Show when={props.entrada()}>
        <text
          x={cx(props.caja())}
          y={cy(props.caja())}
          text-anchor="middle"
          dominant-baseline="central"
          font-size={String(letra())}
          class="fill-current font-mono font-semibold"
        >
          {clave()}
        </text>
      </Show>
    </g>
  );
}

export function Escenario(props: {
  paso: () => PasoClase;
  angosto: () => boolean;
  tocar?: ((clave: Clave) => void) | undefined;
  callado?: boolean;
  compacto?: boolean;
}) {
  const foto = (): Foto => props.paso().foto!;
  const soloOrden = () => Boolean(props.paso().soloOrden);
  const sinCentinelas = () => Boolean(props.paso().sinCentinelas);
  const g = createMemo(() =>
    plano(foto(), props.angosto(), soloOrden(), Boolean(props.compacto)),
  );
  const ultima = () => g().filas - 1;

  const cajas = createMemo(() => {
    const f = foto();
    const mapa = new Map<number, Caja>();
    mapa.set(CAB, g().nodo(0, false));
    mapa.set(FIN, g().nodo(ultima(), false));
    f.orden.forEach((id, i) => mapa.set(id, g().nodo(i + 1, id === f.suelto)));
    const casilla = new Map(f.tabla.map((e) => [e.nodo, e.casilla]));
    for (const n of f.nodos)
      if (!mapa.has(n.id)) mapa.set(n.id, g().muerto(casilla.get(n.id) ?? 0));
    return mapa;
  });
  const enFila = createMemo(() => new Set(foto().orden));
  const muertos = createMemo(
    () =>
      new Set(
        foto()
          .nodos.filter((n) => !enFila().has(n.id))
          .map((n) => n.id),
      ),
  );
  const ids = createMemo(() => foto().nodos.map((n) => n.id));
  const porId = createMemo(() => new Map(foto().nodos.map((n) => [n.id, n])));
  const casillas = createMemo(() =>
    Array.from(
      {
        length: Math.max(
          foto().capacidad,
          ...foto().tabla.map((e) => e.casilla + 1),
        ),
      },
      (_, i) => i,
    ),
  );

  const conCentinelas = () => !sinCentinelas() && !soloOrden();
  const dibujable = (id: number) =>
    conCentinelas() || (id !== CAB && id !== FIN);

  const punteros = createMemo(() => {
    const f = foto();
    const lista: {
      clave: string;
      de: number;
      a: number;
      campo: "ant" | "sig";
    }[] = [
      { clave: enlace(CAB, "sig"), de: CAB, a: f.cabSig, campo: "sig" },
      { clave: enlace(FIN, "ant"), de: FIN, a: f.finAnt, campo: "ant" },
    ];
    for (const id of f.orden) {
      const n = porId().get(id)!;
      lista.push(
        { clave: enlace(id, "sig"), de: id, a: n.sig, campo: "sig" },
        { clave: enlace(id, "ant"), de: id, a: n.ant, campo: "ant" },
      );
    }
    if (soloOrden()) return [];
    return lista.filter(
      (p) =>
        dibujable(p.de) &&
        dibujable(p.a) &&
        !muertos().has(p.a) &&
        cajas().has(p.a),
    );
  });
  const rutaDe = (clave: string) => {
    const p = punteros().find((x) => x.clave === clave);
    if (!p) return undefined;
    return rutaPuntero(
      cajas().get(p.de)!,
      cajas().get(p.a)!,
      p.campo,
      g().angosto,
    );
  };
  const clasesPuntero = (clave: string) => {
    if (props.paso().enlaces?.includes(clave)) return "text-gold";
    return "text-muted-foreground";
  };
  const claves = createMemo(() => punteros().map((p) => p.clave));

  const entradas = createMemo(() => foto().tabla);
  const claveEntrada = (e: EntradaFoto) => `t:${String(e.clave)}`;
  const llaves = createMemo(() => entradas().map(claveEntrada));
  const rutaEntradaDe = (llave: string) => {
    const e = entradas().find((x) => claveEntrada(x) === llave);
    const destino = e && cajas().get(e.nodo);
    if (!e || !destino) return undefined;
    return rutaEntrada(g().casilla(e.casilla), destino, g().angosto);
  };
  const claseEntrada = (llave: string) => {
    const e = entradas().find((x) => claveEntrada(x) === llave);
    if (e && muertos().has(e.nodo)) return "text-destructive";
    if (e && props.paso().entrada === e.clave) return "text-gold";
    return "text-foreground/45";
  };

  const tonoDe = (id: number): Tono => {
    if (muertos().has(id)) return "muerto";
    if (props.paso().nodo === id) return "foco";
    return "normal";
  };
  const orden = () =>
    foto()
      .orden.map((id) => String(porId().get(id)?.clave))
      .join(", ") || "vacía";
  const etiqueta = () =>
    soloOrden()
      ? `Caché de capacidad ${foto().capacidad}, de lo más reciente a lo más viejo: ${orden()}.`
      : `Tabla hash con ${foto().tabla.length} entradas, cada una con una flecha a su nodo, y lista doble de lo más reciente a lo más viejo: ${orden()}.${muertos().size ? ` ${muertos().size} entradas apuntan a un nodo que no está en la lista.` : ""}`;

  const resalta = () => props.paso().resalta;
  const borde = (caja: Caja) => ({
    x: caja.x - 8,
    y: caja.y - 8,
    width: caja.w + 16,
    height: caja.h + 16,
  });
  const marcoTabla = () => {
    const c = casillas();
    const a = g().casilla(c[0]!);
    const b = g().casilla(c.at(-1)!);
    return borde({ x: a.x, y: a.y, w: b.x + b.w - a.x, h: b.y + b.h - a.y });
  };
  const marcoLista = () => {
    const a = g().nodo(0, false);
    const b = g().nodo(ultima(), false);
    return borde({ x: a.x, y: a.y, w: b.x + b.w - a.x, h: b.y + b.h - a.y });
  };

  const rotuloReciente = () => {
    const c = g().nodo(1, false);
    return g().angosto
      ? { x: c.x + c.w + 6, y: cy(c), ancla: "start" as const }
      : { x: cx(c), y: c.y + c.h + 22, ancla: "middle" as const };
  };
  const rotuloVieja = () => {
    const f = foto();
    const c = g().nodo(Math.max(1, f.orden.length), false);
    return g().angosto
      ? { x: c.x + c.w + 6, y: cy(c), ancla: "start" as const }
      : { x: cx(c), y: c.y + c.h + 22, ancla: "middle" as const };
  };

  const tocaNodo = (id: number) => () => {
    const clave = porId().get(id)?.clave;
    const tocar = props.tocar;
    return tocar && clave !== undefined ? () => tocar(clave) : undefined;
  };

  return (
    <svg
      role="group"
      aria-label={etiqueta()}
      viewBox={`0 0 ${g().ancho} ${g().alto}`}
      class="m-auto h-auto max-h-[70dvh] w-full text-foreground"
    >
      <Show when={!soloOrden()}>
        <text
          x={g().angosto ? 0 : g().casilla(casillas()[0]!).x}
          y="16"
          font-size="14"
          class="fill-muted-foreground"
        >
          tabla hash
        </text>
        <text
          x={g().angosto ? g().nodo(0, false).x : 0}
          y={g().angosto ? 16 : g().nodo(0, false).y - 14}
          font-size="14"
          class="fill-muted-foreground"
        >
          lista doble
        </text>
      </Show>
      <Show when={resalta() === "tabla" && !soloOrden()}>
        <rect
          {...marcoTabla()}
          rx="14"
          fill="none"
          stroke-width="2"
          class="stroke-gold"
        />
      </Show>
      <Show when={resalta() === "lista"}>
        <rect
          {...marcoLista()}
          rx="14"
          fill="none"
          stroke-width="2"
          class="stroke-gold"
        />
      </Show>
      <Show when={!soloOrden()}>
        <For each={llaves()}>
          {(llave) => (
            <Flecha
              ruta={() => rutaEntradaDe(llave)}
              clase={() =>
                `transition-colors duration-200 ${claseEntrada(llave)}`
              }
              fina
            />
          )}
        </For>
      </Show>
      <Show when={!soloOrden()}>
        <For each={casillas()}>
          {(i) => (
            <CasillaVista
              caja={() => g().casilla(i)}
              entrada={() => entradas().find((e) => e.casilla === i)}
              foco={() => {
                const e = entradas().find((x) => x.casilla === i);
                return Boolean(e) && props.paso().entrada === e?.clave;
              }}
              rota={() => {
                const e = entradas().find((x) => x.casilla === i);
                return Boolean(e) && muertos().has(e!.nodo);
              }}
            />
          )}
        </For>
      </Show>
      <For each={claves()}>
        {(clave) => (
          <Flecha
            ruta={() => rutaDe(clave)}
            clase={() =>
              `transition-colors duration-200 ${clasesPuntero(clave)}`
            }
            punteada={clave.endsWith(":ant")}
          />
        )}
      </For>
      <Show when={conCentinelas()}>
        <NodoVista
          n={() => undefined}
          rotulo="cab"
          caja={() => cajas().get(CAB)}
          tono={() => "normal"}
          centinela
        />
        <NodoVista
          n={() => undefined}
          rotulo="fin"
          caja={() => cajas().get(FIN)}
          tono={() => "normal"}
          centinela
        />
      </Show>
      <For each={ids()}>
        {(id) => (
          <NodoVista
            n={() => porId().get(id)}
            caja={() => cajas().get(id)}
            tono={() => tonoDe(id)}
            tocar={enFila().has(id) ? tocaNodo(id) : undefined}
          />
        )}
      </For>
      <Show
        when={
          !props.callado &&
          foto().orden.length > 0 &&
          !(g().angosto && foto().suelto !== undefined)
        }
      >
        <text
          x={rotuloReciente().x}
          y={rotuloReciente().y}
          text-anchor={rotuloReciente().ancla}
          dominant-baseline="central"
          font-size="13"
          class="fill-muted-foreground"
        >
          {g().angosto ? "reciente" : "más reciente"}
        </text>
        <Show when={foto().orden.length > 1}>
          <text
            x={rotuloVieja().x}
            y={rotuloVieja().y}
            text-anchor={rotuloVieja().ancla}
            dominant-baseline="central"
            font-size="13"
            class="fill-muted-foreground"
          >
            {g().angosto ? "vieja" : "más vieja"}
          </text>
        </Show>
      </Show>
    </svg>
  );
}

export function usarAngostoLru(raiz: () => HTMLElement | undefined) {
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
