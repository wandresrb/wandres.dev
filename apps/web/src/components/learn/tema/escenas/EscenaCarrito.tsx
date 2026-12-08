/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  comprobar,
  leerPrecio,
  nombreOp,
  suma,
  type Fallos,
  type Fase,
  type Operacion,
} from "@lib/study/escenas/invariantes";
import {
  CarritoLibre,
  guionCarrito,
  type CapituloCarrito,
  type PasoInv,
} from "@lib/study/escenas/invariantes-guiones";
import type { CapituloMesa } from "@lib/study/escenas/invariantes-tablas";
import { BOTON, Lateral, PRINCIPAL, type LineaCodigo } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { InvarianteContrato } from "./invariante-contrato";
import { InvarianteFamosos } from "./invariante-famosos";
import { InvarianteGuardar } from "./invariante-guardar";
import { InvarianteMesa } from "./invariante-mesa";
import {
  Estaciones,
  Historia,
  Mostrador,
  PanelReglas,
  usarAngosto,
} from "./invariante-piezas";
import { InvariantePrueba } from "./invariante-prueba";
import { CAMPO } from "./piezas-pila-cola";

export type Capitulo =
  | CapituloCarrito
  | CapituloMesa
  | "libre"
  | "contrato"
  | "prueba"
  | "guardar"
  | "famosos";

type Linea = { texto: string; fases?: readonly Fase[] };

const AGREGAR: readonly Linea[] = [
  { texto: "función agregar(c, precio):" },
  { texto: "    p ← lugar del primer precio mayor", fases: ["mira"] },
  { texto: "    meter precio en la posición p", fases: ["coloca"] },
  { texto: "    c.total ← c.total + precio", fases: ["suma"] },
];

const AL_FINAL = (nombre: string): readonly Linea[] => [
  { texto: `función ${nombre}(c, precio):` },
  { texto: "    poner precio al final de c.precios", fases: ["coloca"] },
  { texto: "    c.total ← c.total + precio", fases: ["suma"] },
];

const QUITAR: readonly Linea[] = [
  { texto: "función quitar(c, pos):" },
  { texto: "    c.total ← c.total − c.precios[pos]", fases: ["suma"] },
  { texto: "    borrar la posición pos de c.precios", fases: ["borra"] },
];

const QUITAR_MAL: readonly Linea[] = [
  { texto: "función quitar(c, pos):" },
  { texto: "    borrar la posición pos de c.precios", fases: ["borra"] },
  { texto: "    # y termina", fases: ["olvida"] },
];

const REBAJAR = (mover: boolean): readonly Linea[] => [
  { texto: "función rebajar(c, pos, cuanto):" },
  { texto: "    c.precios[pos] ← c.precios[pos] − cuanto", fases: ["mueve"] },
  ...(mover
    ? [{ texto: "    llevarlo a su lugar", fases: ["mueve"] as const }]
    : []),
  { texto: "    c.total ← c.total − cuanto", fases: ["suma"] },
];

const VACIAR: readonly Linea[] = [
  { texto: "función vaciar(c):" },
  { texto: "    borrar todos los precios", fases: ["borra"] },
  { texto: "    c.total ← 0", fases: ["suma"] },
];

const BUSCAR = (sinRegla: boolean): readonly Linea[] => [
  { texto: "función buscar(c, x):" },
  { texto: "    para cada precio p en c.precios:", fases: ["mira"] },
  { texto: "        si p = x: devolver sí", fases: ["encuentra"] },
  ...(sinRegla
    ? []
    : [{ texto: "        si p > x: devolver no", fases: ["para"] as const }]),
  { texto: "    devolver no", fases: ["no-esta"] },
];

const LEER: readonly Linea[] = [
  { texto: "función leer_total(c):" },
  { texto: "    devolver c.total", fases: ["lee"] },
];

const SUMAR: readonly Linea[] = [
  { texto: "función sumar_todo(c):" },
  { texto: "    s ← 0" },
  { texto: "    para cada precio p en c.precios:" },
  { texto: "        s ← s + p", fases: ["mira"] },
  { texto: "    devolver s" },
];

const COMPROBAR_ID = {
  total: "    afirmar c.total = suma(c.precios)",
  orden: "        afirmar a ≤ b",
};

function codigoComprobar(afirma: PasoInv["afirma"], corre: boolean) {
  return [
    { texto: "# total = suma de precios" },
    { texto: "# cada precio ≤ el siguiente" },
    { texto: "función comprobar(c):" },
    { texto: COMPROBAR_ID.total, activa: afirma === "total" || corre },
    { texto: "    para cada par de vecinos a, b:" },
    { texto: COMPROBAR_ID.orden, activa: afirma === "orden" || corre },
  ];
}

function codigoDe(o: Operacion | undefined, f: Fallos): readonly Linea[] {
  switch (o?.op) {
    case "agregar":
      return f.agregarAlFinal ? AL_FINAL("agregar") : AGREGAR;
    case "importar":
      return AL_FINAL("importar");
    case "quitar":
      return f.quitarSinRestar ? QUITAR_MAL : QUITAR;
    case "rebajar":
      return REBAJAR(!f.rebajarSinMover);
    case "vaciar":
      return VACIAR;
    case "buscar":
      return BUSCAR(false);
    case "leer":
      return LEER;
    case "sumar":
      return SUMAR;
    default:
      return [...AGREGAR, ...(f.quitarSinRestar ? QUITAR_MAL : QUITAR)];
  }
}

const RETOS_LIBRE = [
  { id: "total", texto: "Rompe la regla del total." },
  { id: "orden", texto: "Rompe la regla del orden." },
  {
    id: "buscar",
    texto: "Haz que buscar diga «no está» de un precio que está.",
  },
  { id: "dos", texto: "Deja las dos reglas rotas a la vez." },
] as const;

const INTERRUPTORES: readonly { id: keyof Fallos; texto: string }[] = [
  { id: "quitarSinRestar", texto: "quitar olvida restar" },
  { id: "agregarAlFinal", texto: "agregar pone al final sin mirar" },
  { id: "rebajarSinMover", texto: "rebajar no mueve el precio" },
];

function Carro(props: { capitulo: CapituloCarrito | "libre" }) {
  const c = props.capitulo;
  const libre = c === "libre";
  let mesa = new CarritoLibre();
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);

  const r = usarRecorrido<PasoInv>({
    raiz: () => raiz,
    inicial: () => (c === "libre" ? mesa.g.pasos : guionCarrito(c)),
    libre,
    tiempo: 1700,
  });

  const [inspeccion, setInspeccion] = createSignal<number>();
  const [elegido, setElegido] = createSignal<number>();
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [fallos, setFallos] = createSignal<Fallos>({});
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const visto = createMemo(() =>
    r.espera() ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const hecho = () => {
    const k = inspeccion();
    return k === undefined ? undefined : visto().historia[k];
  };
  const foto = () => hecho()?.foto ?? visto().foto;
  const reglas = () => {
    const h = hecho();
    return h ? comprobar(h.foto) : visto().reglas;
  };
  const panel = () => (hecho() ? ("visto" as const) : visto().panel);
  const toca = () => (r.espera() ? r.paso().toca : undefined);

  createEffect(
    () => r.espera(),
    (espera) => {
      if (!espera) setInspeccion(undefined);
    },
  );

  const ids = createMemo(() => {
    const todos = new Set<number>();
    for (const p of r.pasos()) for (const x of p.foto.items) todos.add(x.id);
    return [...todos];
  });
  const tope = createMemo(() => {
    const pasos = c === "trampas" ? [visto()] : r.pasos();
    let mayor = 40;
    for (const p of pasos)
      mayor = Math.max(mayor, p.foto.total, suma(p.foto.items));
    return mayor;
  });
  const foco = createMemo(() => {
    const s = new Set(hecho() || toca() ? [] : (visto().foco ?? []));
    const e = elegido();
    if (libre && e !== undefined) s.add(e);
    return s as ReadonlySet<number>;
  });
  const par = () =>
    panel() === "visto" && !toca()
      ? reglas().find((x) => x.id === "orden")?.par
      : undefined;

  const estaciones = () => {
    const p = visto();
    const texto = hecho()?.texto ?? (p.op ? nombreOp(p.op) : undefined);
    const op = {
      nombre: "operación",
      valor: texto ?? "·",
      activa: Boolean(p.op) && !hecho(),
    };
    return texto || !p.medidas.length ? [op, ...p.medidas] : p.medidas;
  };

  const lineas = (): readonly LineaCodigo[] => {
    const p = visto();
    const comprueba = p.fase === "comprueba" && !r.espera();
    const base = codigoDe(p.op, p.fallos).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(p.fase) ?? false),
    }));
    if (c === "comprobar" || comprueba)
      return [
        ...(c === "comprobar" && !p.op ? [] : base),
        ...codigoComprobar(p.afirma, comprueba && !p.afirma),
      ];
    return base;
  };

  const lograr = (id: string) => {
    if (!logrados().has(id)) setLogrados(new Set([...logrados(), id]));
  };
  const operar = (o: Operacion) => {
    setAviso("");
    const { pasos, final } = mesa.operar(o);
    r.agregar(pasos);
    const f = pasos.at(-1)!.foto;
    const rotas = comprobar(f).filter((x) => !x.cumple);
    if (rotas.some((x) => x.id === "total")) lograr("total");
    if (rotas.some((x) => x.id === "orden")) lograr("orden");
    if (rotas.length === 2) lograr("dos");
    if (
      o.op === "buscar" &&
      final.fase !== "encuentra" &&
      f.items.some((x) => x.precio === o.precio)
    )
      lograr("buscar");
  };
  const conPrecio = (hacer: (n: number) => void) => {
    const n = leerPrecio(entrada());
    if (n === undefined) return setAviso("Escribe un entero de 1 a 99.");
    setEntrada("");
    hacer(n);
  };
  const posicionElegida = () => {
    const f = mesa.g.c.foto();
    const k = f.items.findIndex((x) => x.id === elegido());
    if (k < 0) setAviso("Toca primero un precio del carrito.");
    return k < 0 ? undefined : k;
  };
  const cambiarFallo = (id: keyof Fallos, si: boolean) => {
    const nuevos = { ...fallos(), [id]: si };
    setFallos(nuevos);
    mesa.g.c.fallos = nuevos;
  };
  const reiniciar = () => {
    if (c !== "libre") return r.poner(guionCarrito(c));
    mesa = new CarritoLibre(fallos());
    setElegido(undefined);
    setAviso("");
    r.poner(mesa.g.pasos);
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Estaciones lista={estaciones} />

      <Mostrador
        foto={foto}
        ids={ids}
        angosto={angosto}
        tope={tope}
        foco={foco}
        par={par}
        conOrden={() => panel() === "visto" && !visto().soloTotal}
        pasajero={() => panel() === "sin-mirar"}
        elegible={() => toca() === "celda" || libre}
        tocar={(id) => (libre ? setElegido(id) : r.responder(id))}
      />

      <PanelReglas
        panel={panel}
        reglas={reglas}
        soloTotal={() => visto().soloTotal}
        afirma={() => visto().afirma}
        tocable={() => toca() === "regla"}
        tocar={(id) => r.responder(id)}
      />

      <Historia
        hechos={() => visto().historia}
        conEstado={() => visto().panel === "visto"}
        ahora={inspeccion}
        tocar={() =>
          toca() === "historia"
            ? (k) => {
                setInspeccion(k);
                r.responder(k);
              }
            : undefined
        }
      />

      <Show when={hecho()}>
        {(h) => (
          <p role="status" class="m-0 type-body-sm">
            Justo después de <span class="font-mono">{h().texto}</span>:{" "}
            {h().bien ? "las reglas siguen en pie." : "la regla ya está rota."}
          </p>
        )}
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              conPrecio((precio) => operar({ op: "agregar", precio }));
            }}
          >
            <label class="flex w-28 flex-col gap-1 type-caption">
              Precio o rebaja
              <input
                class={CAMPO}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                inputmode="numeric"
                maxlength={2}
                autocomplete="off"
                placeholder="12"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              agregar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() =>
                conPrecio((precio) => operar({ op: "buscar", precio }))
              }
            >
              buscar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => {
                const pos = posicionElegida();
                if (pos !== undefined) {
                  setElegido(undefined);
                  operar({ op: "quitar", pos });
                }
              }}
            >
              quitar el elegido
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => {
                const pos = posicionElegida();
                if (pos !== undefined)
                  conPrecio((cuanto) => operar({ op: "rebajar", pos, cuanto }));
              }}
            >
              rebajar el elegido
            </button>
          </form>
          <Show when={aviso()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {aviso()}
            </p>
          </Show>
          <div class="flex flex-wrap gap-x-4">
            <For each={INTERRUPTORES}>
              {(f) => (
                <label class="flex min-h-11 items-center gap-2 type-caption">
                  <input
                    type="checkbox"
                    checked={fallos()[f.id] === true}
                    onChange={(e) =>
                      cambiarFallo(f.id, e.currentTarget.checked)
                    }
                  />
                  {f.texto}
                </label>
              )}
            </For>
          </div>
          <Retos retos={RETOS_LIBRE} logrados={logrados()} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}

const ES_MESA = (c: Capitulo): c is CapituloMesa =>
  c === "reconocer" || c === "culpable" || c === "vector" || c === "registro";

export default function EscenaCarrito(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Carro capitulo={c as CapituloCarrito | "libre"} />}>
      <Match when={ES_MESA(c)}>
        <InvarianteMesa capitulo={c as CapituloMesa} />
      </Match>
      <Match when={c === "contrato"}>
        <InvarianteContrato />
      </Match>
      <Match when={c === "prueba"}>
        <InvariantePrueba />
      </Match>
      <Match when={c === "guardar"}>
        <InvarianteGuardar />
      </Match>
      <Match when={c === "famosos"}>
        <InvarianteFamosos />
      </Match>
    </Switch>
  );
}
