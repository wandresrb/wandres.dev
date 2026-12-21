/** @jsxImportSource @solidjs/web */
import {
  For,
  Match,
  Show,
  Switch,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import {
  leerValor,
  type Errores,
  type Fase,
  type PasoAnillo,
} from "@lib/study/escenas/buffer-y-deque";
import {
  AnilloLibre,
  guionAnillo,
  guionCrecer,
  guionLleno,
  guionPolitica,
  guionResta,
  type CapituloAnillo,
  type DisenoLleno,
  type Politica,
} from "@lib/study/escenas/buffer-y-deque-guiones";
import { Figura } from "./anillo-figura";
import { AnilloCosto } from "./anillo-costo";
import { AnilloVentana } from "./anillo-ventana";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { CAMPO, Cinta, Estacion } from "./piezas-pila-cola";

export type Capitulo =
  | CapituloAnillo
  | "lleno"
  | "politica"
  | "resta"
  | "crecer"
  | "libre"
  | "costo"
  | "ventana";

type Linea = { texto: string; fases?: readonly Fase[] };

const CODIGO_RECTA: readonly Linea[] = [
  { texto: "función encolar(x):" },
  { texto: "    si fin = c: no hay sitio", fases: ["fuera"] },
  { texto: "    datos[fin] ← x", fases: ["entra"] },
  { texto: "    fin ← fin + 1", fases: ["entra"] },
  { texto: "función desencolar():" },
  { texto: "    x ← datos[inicio]", fases: ["sale"] },
  { texto: "    inicio ← inicio + 1", fases: ["sale"] },
  { texto: "    devolver x" },
];

const CODIGO_COLA: readonly Linea[] = [
  { texto: "función encolar(b, x):" },
  { texto: "    si b.longitud = c: devolver lleno", fases: ["lleno"] },
  { texto: "    b.datos[(b.inicio + b.longitud) mod c] ← x", fases: ["entra"] },
  { texto: "    b.longitud ← b.longitud + 1", fases: ["entra"] },
  { texto: "función desencolar(b):" },
  { texto: "    si b.longitud = 0: devolver nada", fases: ["vacia"] },
  { texto: "    x ← b.datos[b.inicio]", fases: ["sale"] },
  { texto: "    b.inicio ← (b.inicio + 1) mod c", fases: ["sale"] },
  { texto: "    b.longitud ← b.longitud − 1", fases: ["sale"] },
  { texto: "    devolver x" },
];

const CODIGO_DEQUE: readonly Linea[] = [
  { texto: "función agregar_atras(b, x):" },
  { texto: "    b.datos[(b.inicio + b.longitud) mod c] ← x", fases: ["entra"] },
  { texto: "    b.longitud ← b.longitud + 1", fases: ["entra"] },
  { texto: "función agregar_frente(b, x):" },
  { texto: "    b.inicio ← (b.inicio − 1 + c) mod c", fases: ["frente"] },
  { texto: "    b.datos[b.inicio] ← x", fases: ["frente"] },
  { texto: "    b.longitud ← b.longitud + 1", fases: ["frente"] },
  { texto: "función quitar_frente(b):" },
  { texto: "    x ← b.datos[b.inicio]", fases: ["sale"] },
  { texto: "    b.inicio ← (b.inicio + 1) mod c", fases: ["sale"] },
  { texto: "    b.longitud ← b.longitud − 1", fases: ["sale"] },
  { texto: "función quitar_atras(b):" },
  { texto: "    b.longitud ← b.longitud − 1", fases: ["quita-atras"] },
  {
    texto: "    devolver b.datos[(b.inicio + b.longitud) mod c]",
    fases: ["quita-atras"],
  },
];

const CODIGO_RESTA = (sinC: boolean): readonly Linea[] => [
  { texto: "función agregar_frente(b, x):" },
  {
    texto: sinC
      ? "    b.inicio ← (b.inicio − 1) mod c"
      : "    b.inicio ← (b.inicio − 1 + c) mod c",
    fases: ["frente", "fuera"],
  },
  { texto: "    b.datos[b.inicio] ← x", fases: ["frente"] },
  { texto: "    b.longitud ← b.longitud + 1", fases: ["frente"] },
];

const CODIGO_CRECER = (talCual: boolean): readonly Linea[] => [
  { texto: "función crecer(b):" },
  { texto: "    nuevo ← bloque de 2 × c celdas", fases: ["crece"] },
  { texto: "    para i desde 0 hasta longitud − 1:" },
  {
    texto: talCual
      ? "        nuevo[i] ← datos[i]"
      : "        nuevo[i] ← datos[(inicio + i) mod c]",
    fases: ["copia"],
  },
  {
    texto: talCual ? "    # inicio se queda igual" : "    inicio ← 0",
    fases: ["reubica"],
  },
  { texto: "agregar_atras(b, x)", fases: ["entra"] },
];

const CODIGO_POLITICA: readonly Linea[] = [
  { texto: "si b.longitud = c:" },
  { texto: "    rechazar:     devolver lleno", fases: ["lleno"] },
  { texto: "    sobrescribir: b.datos[b.inicio] ← x", fases: ["pisa"] },
  {
    texto: "                  b.inicio ← (b.inicio + 1) mod c",
    fases: ["pisa"],
  },
  {
    texto: "    crecer:       copiar a un bloque mayor",
    fases: ["crece", "copia", "reubica"],
  },
  { texto: "b.datos[(b.inicio + b.longitud) mod c] ← x", fases: ["entra"] },
];

const CODIGO_LLENO: Readonly<Record<DisenoLleno, readonly Linea[]>> = {
  "dos-indices": [
    { texto: "función vacia(b):" },
    { texto: "    devolver b.inicio = b.fin", fases: ["inicio"] },
    { texto: "función encolar(b, x):" },
    { texto: "    b.datos[b.fin] ← x", fases: ["entra"] },
    { texto: "    b.fin ← (b.fin + 1) mod c", fases: ["entra"] },
  ],
  longitud: CODIGO_COLA,
  "celda-libre": [
    { texto: "función lleno(b):" },
    { texto: "    devolver (b.fin + 1) mod c = b.inicio", fases: ["lleno"] },
    { texto: "función encolar(b, x):" },
    { texto: "    si lleno(b): devolver lleno", fases: ["lleno"] },
    { texto: "    b.datos[b.fin] ← x", fases: ["entra"] },
    { texto: "    b.fin ← (b.fin + 1) mod c", fases: ["entra"] },
  ],
};

const DISENOS: readonly { id: DisenoLleno; nombre: string }[] = [
  { id: "dos-indices", nombre: "Solo inicio y fin" },
  { id: "longitud", nombre: "Con longitud" },
  { id: "celda-libre", nombre: "Con una celda libre" },
];

const POLITICAS: readonly { id: Politica; nombre: string }[] = [
  { id: "rechazar", nombre: "Rechazar" },
  { id: "sobrescribir", nombre: "Sobrescribir lo más viejo" },
  { id: "crecer", nombre: "Crecer" },
];

const RETOS_LIBRE = [
  { id: "vuelta", texto: "Haz que fin dé la vuelta por la última celda." },
  { id: "salto", texto: "Con inicio en 0, agrega por delante." },
  { id: "partido", texto: "Deja los valores partidos en dos trozos." },
  { id: "crece", texto: "Llénala hasta que crezca." },
  { id: "rompe", texto: "Activa un error y rómpela." },
] as const;

const ERRORES: readonly { id: keyof Errores; texto: string }[] = [
  { id: "sinMod", texto: "Olvidar el mod al avanzar" },
  { id: "sinC", texto: "Olvidar el + c al retroceder" },
  { id: "talCual", texto: "Copiar tal cual al crecer" },
];

const conSigno = (n: number) => String(n).replace("-", "−");

type CapituloRing = Exclude<Capitulo, "costo" | "ventana">;

function Anillo(props: { capitulo: CapituloRing }) {
  const c = props.capitulo;
  const libre = c === "libre";
  const [errores, setErrores] = createSignal<Errores>({});
  const [diseno, setDiseno] = createSignal<DisenoLleno>("dos-indices");
  const [politica, setPolitica] = createSignal<Politica | undefined>();
  const [sinC, setSinC] = createSignal(false);
  const [talCual, setTalCual] = createSignal(false);
  let mesa = new AnilloLibre();

  const inicial = (): readonly PasoAnillo[] => {
    if (c === "libre") return mesa.primero();
    if (c === "lleno") return guionLleno(diseno());
    if (c === "politica") return guionPolitica(politica());
    if (c === "resta") return guionResta(sinC());
    if (c === "crecer") return guionCrecer(talCual() ? "tal-cual" : "logico");
    return guionAnillo(c);
  };

  let raiz: HTMLDivElement | undefined;
  const [angosto, setAngosto] = createSignal(false);
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const r = usarRecorrido<PasoAnillo>({
    raiz: () => raiz,
    inicial,
    libre,
    tiempo: 1500,
  });
  const visto = createMemo(() =>
    r.espera() && r.paso().ocultar ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const tocaCelda = () => Boolean(r.espera()) && r.paso().toca === "celda";
  const oculto = () => Boolean(r.espera()) && r.paso().oculto === true;
  const calculo = () => {
    if (r.espera() && !tocaCelda()) return undefined;
    return r.espera() ? r.paso().calculo : visto().calculo;
  };

  const lineas = () => {
    const p = visto();
    const base = (() => {
      if (c === "problema") return CODIGO_RECTA;
      if (c === "resto")
        return [
          { texto: "celda ← a mod c" },
          { texto: "# si c es potencia de 2:" },
          { texto: "celda ← a & (c − 1)" },
        ];
      if (c === "lleno") return CODIGO_LLENO[diseno()];
      if (c === "politica") return CODIGO_POLITICA;
      if (c === "resta") return CODIGO_RESTA(sinC());
      if (c === "crecer") return CODIGO_CRECER(talCual());
      if (c === "libre")
        return p.crece
          ? CODIGO_CRECER(errores().talCual === true)
          : CODIGO_DEQUE;
      if (c === "deque") return CODIGO_DEQUE;
      return CODIGO_COLA;
    })();
    return base.map((l: Linea, k) => ({
      texto: l.texto,
      activa:
        !r.espera() &&
        (c === "resto"
          ? p.bits
            ? k === 2
            : k === 0
          : l.fases?.includes(p.fase)),
    }));
  };

  const lograr = (ps: readonly PasoAnillo[]) => {
    const nuevos = ps.flatMap((p) => p.logros ?? []);
    if (nuevos.length)
      setLogrados((prev) => new Set([...prev, ...nuevos]));
  };
  const operar = (ps: readonly PasoAnillo[]) => {
    setAviso("");
    r.agregar(ps);
    lograr(ps);
  };
  const siguiente = () => {
    const usados = mesa.anillo.orden().filter((v) => typeof v === "number");
    return Math.max(0, ...(usados as number[])) + 10;
  };
  const meter = (por: "atras" | "frente") => {
    const texto = entrada().trim();
    const valor = texto ? leerValor(texto) : siguiente();
    if (valor === undefined)
      return void setAviso(
        "Escribe un entero de hasta 3 cifras o una palabra corta.",
      );
    setEntrada("");
    operar(por === "atras" ? mesa.atras(valor) : mesa.frente(valor));
  };
  const cambiarError = (id: keyof Errores, activo: boolean) => {
    const nuevos = { ...errores(), [id]: activo };
    setErrores(nuevos);
    setAviso("");
    mesa = new AnilloLibre(nuevos);
    r.poner(mesa.primero());
  };
  const reiniciar = () => {
    if (libre) mesa = new AnilloLibre(errores());
    r.poner(inicial());
  };
  const elegirDiseno = (d: DisenoLleno) => {
    setDiseno(d);
    r.poner(guionLleno(d));
  };
  const elegirPolitica = (p: Politica) => {
    setPolitica(p);
    r.poner(guionPolitica(p));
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
    const f = visto().foto;
    const conteo = r.espera() ? r.paso().conteo : visto().conteo;
    if (conteo) {
      const callar = Boolean(r.espera());
      return [
        { nombre: "a", valor: String(conteo.a) },
        {
          nombre: `a ÷ ${conteo.c}`,
          valor: callar ? "?" : `${conteo.cociente} y sobran ${conteo.resto}`,
        },
        {
          nombre: `a mod ${conteo.c}`,
          valor: callar ? "?" : String(conteo.resto),
          activa: !callar,
        },
      ];
    }
    const ocultarFin = tocaCelda();
    const finValor = () => {
      if (ocultarFin || f.fin === null) return "?";
      return f.fin >= f.c ? `${f.fin}: no existe` : String(f.fin);
    };
    const fueraInicio = f.inicio !== null && (f.inicio < 0 || f.inicio >= f.c);
    const fase = visto().fase;
    return [
      {
        nombre: "inicio",
        valor: conSigno(f.inicio ?? 0),
        activa: !r.espera() && (fase === "sale" || fase === "frente"),
        alerta: fueraInicio,
      },
      {
        nombre: "longitud",
        valor: f.longitud === null ? "—" : String(f.longitud),
        activa: !r.espera() && (fase === "entra" || fase === "quita-atras"),
      },
      {
        nombre: "fin",
        valor: finValor(),
        alerta: f.fin !== null && f.fin >= f.c,
      },
      {
        nombre: "devuelve",
        valor:
          r.espera() || visto().devuelto === undefined
            ? "·"
            : String(visto().devuelto),
      },
    ];
  };

  const orden = () => {
    const f = visto().foto;
    if (f.longitud === null || f.inicio === null) return undefined;
    const trozos = Array.from({ length: f.longitud }, (_, i) => {
      const v = f.celdas[(f.inicio! + i) % f.c] ?? null;
      return v === null ? "nada" : String(v);
    });
    return trozos.length ? trozos : [" "];
  };

  const alerta = () => (r.espera() ? undefined : visto().alerta);
  const conCuenta = c !== "resto" && c !== "problema";

  const etiqueta = () => {
    const f = visto().foto;
    if (oculto()) return `El código ve inicio ${f.inicio} y fin ${f.fin}.`;
    const celdas = f.celdas.map((v) => v ?? "libre").join(", ");
    return `${f.c} celdas: ${celdas}. inicio en ${f.inicio}, fin en ${f.fin}.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        class={[
          "grid gap-1.5 sm:gap-2",
          !conCuenta
            ? estaciones().length === 3
              ? "grid-cols-3"
              : "grid-cols-4"
            : "grid-cols-4 sm:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.7fr)_minmax(0,1fr)]",
        ]}
      >
        <For each={estaciones()}>{(e) => <Estacion {...e} />}</For>
        <Show when={conCuenta}>
          <div class="col-span-4 grid grid-cols-subgrid gap-1.5 sm:col-span-2 sm:gap-2 max-sm:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <Estacion
              nombre={calculo()?.nombre ?? "la cuenta"}
              valor={
                calculo()
                  ? r.espera()
                    ? calculo()!.suma
                    : `${calculo()!.suma} = ${conSigno(calculo()!.a)}`
                  : "·"
              }
            />
            <Estacion
              nombre={
                calculo()
                  ? `${conSigno(calculo()!.a)} mod ${calculo()!.c}`
                  : "el resto"
              }
              valor={
                calculo() ? (r.espera() ? "?" : conSigno(calculo()!.res)) : "·"
              }
              activa={Boolean(calculo()) && !r.espera()}
              alerta={(calculo()?.res ?? 0) < 0}
            />
          </div>
        </Show>
      </div>

      <Show when={visto().bits}>
        {(b) => (
          <div class="grid grid-cols-3 gap-1.5 font-mono sm:gap-2">
            <Estacion nombre="11 en bits" valor={b().a} />
            <Estacion nombre="7 en bits" valor={b().mascara} />
            <Estacion nombre="11 & 7" valor={b().resto} activa />
          </div>
        )}
      </Show>

      <Show when={c !== "resto" && orden()}>
        {(o) => (
          <div class="flex flex-wrap items-center gap-2">
            <span class="type-caption text-muted-foreground">
              Orden de salida
            </span>
            <Cinta
              titulo="Orden en que saldrían los valores"
              fichas={o()}
              cursor={undefined}
              mal={undefined}
            />
          </div>
        )}
      </Show>

      <Figura
        paso={visto}
        angosto={angosto}
        conAnillo={c !== "problema"}
        ocultarFin={tocaCelda}
        oculto={oculto}
        tocable={tocaCelda}
        tocar={(k) => r.responder(k)}
        etiqueta={etiqueta}
      />

      <p
        role="status"
        class="m-0 min-h-6 type-body-sm font-semibold text-destructive"
      >
        <Show when={alerta()}>
          <span aria-hidden="true">✕ </span>
          {alerta()}
        </Show>
      </p>

      <Show when={c === "lleno"}>
        <div class="flex flex-wrap gap-2 border-t border-border pt-4">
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
      </Show>

      <Show when={c === "politica"}>
        <div class="flex flex-wrap gap-2 border-t border-border pt-4">
          <For each={POLITICAS}>
            {(p) => (
              <button
                type="button"
                aria-pressed={politica() === p.id ? "true" : "false"}
                class={politica() === p.id ? PRINCIPAL : BOTON}
                onClick={() => elegirPolitica(p.id)}
              >
                {p.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <Show when={c === "resta"}>
        <label class="flex min-h-11 items-center gap-2 border-t border-border pt-4 type-caption">
          <input
            type="checkbox"
            checked={sinC()}
            onChange={(e) => {
              setSinC(e.currentTarget.checked);
              r.poner(guionResta(e.currentTarget.checked));
            }}
          />
          Olvidar el + c (el error)
        </label>
      </Show>

      <Show when={c === "crecer"}>
        <label class="flex min-h-11 items-center gap-2 border-t border-border pt-4 type-caption">
          <input
            type="checkbox"
            checked={talCual()}
            onChange={(e) => {
              setTalCual(e.currentTarget.checked);
              r.poner(
                guionCrecer(e.currentTarget.checked ? "tal-cual" : "logico"),
              );
            }}
          />
          Copiar tal cual (el error)
        </label>
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              meter("atras");
            }}
          >
            <label class="flex w-24 flex-col gap-1 type-caption">
              Valor
              <input
                class={CAMPO}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                maxlength={6}
                autocomplete="off"
                placeholder={String(siguiente())}
              />
            </label>
            <button type="button" class={BOTON} onClick={() => meter("frente")}>
              agregar_frente
            </button>
            <button type="submit" class={PRINCIPAL}>
              agregar_atras
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar(mesa.quitaFrente())}
            >
              quitar_frente
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar(mesa.quitaAtras())}
            >
              quitar_atras
            </button>
          </form>
          <Show when={aviso()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {aviso()}
            </p>
          </Show>
          <div class="flex flex-wrap gap-x-4">
            <For each={ERRORES}>
              {(e) => (
                <label class="flex min-h-11 items-center gap-2 type-caption">
                  <input
                    type="checkbox"
                    checked={errores()[e.id] === true}
                    onChange={(ev) =>
                      cambiarError(e.id, ev.currentTarget.checked)
                    }
                  />
                  {e.texto}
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

export default function EscenaAnillo(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Anillo capitulo={props.capitulo as CapituloRing} />}>
      <Match when={props.capitulo === "costo"}>
        <AnilloCosto />
      </Match>
      <Match when={props.capitulo === "ventana"}>
        <AnilloVentana />
      </Match>
    </Switch>
  );
}
