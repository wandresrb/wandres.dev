/** @jsxImportSource @solidjs/web */
import { CheckIcon, XIcon } from "@ui/solid/icons";
import { styled } from "@ui/solid/style";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  untrack,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  ENTRADAS_ORACULO,
  ESTRATEGIAS,
  MARCAS_ORACULO,
  RESERVAS,
  conMiles,
  leerReservas,
  mejorReservas,
  pasoEspera,
  textoReservas,
  trazarEstrategia,
  trazarOraculo,
  trazarPresupuesto,
  trazarRegla,
  type Candidata,
  type Estrategia,
  type FaseBanco,
  type PasoBanco,
  type PasoOraculo,
  type PasoPresupuesto,
  type Reserva,
} from "@lib/study/escenas/elegir-la-estrategia";
import { DISCRETO, Lateral, type LineaCodigo } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  "probar" | "regla" | "tabla" | "banco" | "oraculo" | "presupuesto";

type Linea = { texto: string; fases?: readonly FaseBanco[] };

const VORAZ: Linea[] = [
  { texto: "función voraz(reservas):" },
  { texto: "    ordenar reservas según la regla", fases: ["ordena"] },
  { texto: "    para cada r en ese orden:", fases: ["mira"] },
  { texto: "        si r no choca con lo aceptado:", fases: ["mira"] },
  { texto: "            aceptar r", fases: ["mira"] },
  { texto: "    devolver lo aceptado", fases: ["fin", "contraste"] },
];

const CODIGOS: Record<Estrategia, Linea[]> = {
  fin: VORAZ,
  pago: VORAZ,
  hora: VORAZ,
  mitad: [
    { texto: "función partir(lista):" },
    { texto: "    si queda una reserva: devolverla" },
    { texto: "    izq ← partir(primera mitad)", fases: ["parte"] },
    { texto: "    der ← partir(segunda mitad)", fases: ["parte"] },
    { texto: "    devolver juntar(izq, der)", fases: ["junta", "fin"] },
  ],
  tabla: [
    { texto: "ordenar pedidos por fin", fases: ["ordena"] },
    { texto: "mejor[0] ← 0", fases: ["ordena"] },
    { texto: "para i desde 1 hasta n:", fases: ["busca"] },
    { texto: "    p ← último que termina antes de i", fases: ["busca"] },
    {
      texto: "    mejor[i] ← máximo(mejor[i − 1], pago[i] + mejor[p])",
      fases: ["escribe"],
    },
    { texto: "volver desde n, anotando lo aceptado", fases: ["vuelve", "fin"] },
  ],
  ramas: [
    { texto: "función explorar(k, aceptadas):" },
    { texto: "    si k = n: anotar si mejora", fases: ["mejora"] },
    { texto: "    si r[k] no choca:", fases: ["explora"] },
    { texto: "        explorar(k + 1, con r[k])", fases: ["explora"] },
    { texto: "    explorar(k + 1, sin r[k])", fases: ["explora", "fin"] },
  ],
};

const ORACULO: Linea[] = [
  { texto: "para cada entrada al azar de 6 reservas:", fases: ["espera"] },
  { texto: "    suya ← estrategia(entrada)", fases: ["contraste"] },
  { texto: "    mejor ← fuerza_bruta(entrada)", fases: ["contraste"] },
  { texto: "    si suya < mejor:", fases: ["contraste"] },
  { texto: "        anotar el contraejemplo", fases: ["contraste"] },
  { texto: "contar los fallos", fases: ["fin"] },
];

const PRESUPUESTO = [
  "operaciones ← costo(n)",
  "segundos ← operaciones / 10⁸",
  "si segundos ≤ 1: cabe",
];

const EJEMPLOS = [
  {
    nombre: "Pagos iguales",
    texto: "1-4:1, 3-5:1, 0-6:1, 5-7:1, 4-9:1, 7-10:1",
  },
  { nombre: "Uno largo y rico", texto: "0-10:20, 1-3:4, 4-6:4, 7-9:4" },
  {
    nombre: "Nada choca",
    texto: "0-2:3, 2-4:5, 4-6:2, 6-8:4, 8-10:6, 10-12:1, 12-14:2, 14-16:3",
  },
];

const ORDEN_ESTRATEGIAS = Object.keys(ESTRATEGIAS) as Estrategia[];
const CANDIDATAS: readonly Candidata[] = ["fin", "pago", "hora", "tabla"];

const FILA = 34;
const CABECERA = 24;
const EJE = 24;
const COL_LETRA = 26;

const cuentaOps = (v: number) =>
  `${conMiles(v)} ${v === 1 ? "operación" : "operaciones"}`;

function Plano(props: {
  paso: () => PasoBanco;
  ancho: () => number;
  conTabla: boolean;
  oculta: () => boolean;
}) {
  const paso = props.paso;
  const lienzo = () => props.ancho() - 40;
  const derecha = () => (props.conTabla ? 100 : 48);
  const horas = () => Math.max(...paso().filas.map((r) => r.fin), 1);
  const xDe = (h: number) =>
    COL_LETRA + (h / horas()) * (lienzo() - COL_LETRA - derecha() - 8);
  const filaBase = () => (props.conTabla ? 1 : 0);
  const posicion = (r: Reserva) => {
    const orden = paso().orden;
    const k = orden ? orden.indexOf(r.id) : paso().filas.indexOf(r);
    return Math.max(0, k);
  };
  const yDe = (k: number) => CABECERA + (k + filaBase()) * FILA;
  const alto = () => CABECERA + (paso().filas.length + filaBase()) * FILA + EJE;
  const marcas = () => {
    const paso_ = horas() > 12 ? 4 : 2;
    return Array.from(
      { length: Math.floor(horas() / paso_) + 1 },
      (_, k) => k * paso_,
    );
  };
  const salto = () => (props.oculta() ? undefined : paso().salto);
  const xCol = () => lienzo() - derecha() + 8;
  const yFila = (i: number) => CABECERA + i * FILA + FILA / 2 - 2;
  const curva = () => {
    const s = salto();
    if (!s) return "";
    const x = xCol() + 14;
    return `M ${x} ${yFila(s.i)} C ${x - 22} ${yFila(s.i)}, ${x - 22} ${yFila(s.p)}, ${x} ${yFila(s.p)}`;
  };
  const etiqueta = () => {
    const p = paso();
    const dentro = p.dentro.length ? p.dentro.join(", ") : "ninguna";
    return `${p.filas.length} reservas sobre sus horas. Dentro: ${dentro}. Fuera: ${p.fuera.join(", ") || "ninguna"}.`;
  };
  const miraIndice = () => {
    const p = paso();
    const r = p.filas.find((f) => f.id === p.mira);
    return r ? posicion(r) : -1;
  };

  return (
    <svg
      role="img"
      aria-label={etiqueta()}
      viewBox={`0 0 ${lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <Show when={props.conTabla}>
        <text
          x={xCol() + 26}
          y={14}
          text-anchor="middle"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          p
        </text>
        <text
          x={lienzo() - 22}
          y={14}
          text-anchor="middle"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          mejor
        </text>
        <text
          x={COL_LETRA}
          y={CABECERA + FILA / 2 + 2}
          class="fill-muted-foreground text-[12px]"
        >
          sin reservas
        </text>
      </Show>
      <Show when={!props.conTabla}>
        <text
          x={lienzo() - 22}
          y={14}
          text-anchor="middle"
          class="fill-muted-foreground text-[12px]"
        >
          pago
        </text>
      </Show>
      <For each={marcas()}>
        {(h) => (
          <g>
            <line
              x1={xDe(h)}
              x2={xDe(h)}
              y1={CABECERA - 4}
              y2={alto() - EJE + 2}
              class="stroke-border"
              stroke-dasharray="2 4"
            />
            <text
              x={xDe(h)}
              y={alto() - 6}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {h}
            </text>
          </g>
        )}
      </For>
      <For each={paso().filas}>
        {(r) => {
          const dentro = () => paso().dentro.includes(r.id);
          const fuera = () => paso().fuera.includes(r.id);
          const mejor = () => paso().mejorIds?.includes(r.id) ?? false;
          const conOtro = () =>
            !props.oculta() && mejor() && Boolean(paso().mejorIds);
          return (
            <Vuelo x={() => 0} y={() => yDe(posicion(r))}>
              <text
                x={10}
                y={FILA / 2 - 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[14px] font-semibold"
              >
                {r.id}
              </text>
              <rect
                x={xDe(r.inicio)}
                y={4}
                width={xDe(r.fin) - xDe(r.inicio)}
                height={FILA - 12}
                rx="6"
                stroke-width={conOtro() ? 2 : 1.5}
                stroke-dasharray={conOtro() ? "5 3" : undefined}
                data-foco={paso().mira === r.id ? "" : undefined}
                class={[
                  "transition-colors duration-200",
                  dentro()
                    ? "fill-gold/40 stroke-gold"
                    : conOtro()
                      ? "fill-card stroke-foreground"
                      : fuera()
                        ? "fill-transparent stroke-border"
                        : "escena-cubeta",
                ]}
              />
              <Show when={fuera()}>
                <line
                  x1={xDe(r.inicio) + 3}
                  x2={xDe(r.fin) - 3}
                  y1={FILA / 2 - 2}
                  y2={FILA / 2 - 2}
                  stroke-width="1.5"
                  class="stroke-destructive"
                />
              </Show>
              <Show when={!props.conTabla}>
                <text
                  x={lienzo() - 22}
                  y={FILA / 2 - 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px]"
                >
                  {r.pago}
                  {dentro() ? " ✓" : ""}
                </text>
              </Show>
            </Vuelo>
          );
        }}
      </For>
      <Show when={props.conTabla}>
        <For each={paso().mejor ?? []}>
          {(v, i) => {
            const pv = () => (i() === 0 ? undefined : paso().p?.[i()]);
            const foco = () =>
              !props.oculta() &&
              (paso().salto?.i === i() || paso().salto?.p === i());
            return (
              <g>
                <Show when={pv() !== undefined}>
                  <text
                    x={xCol() + 26}
                    y={yFila(i())}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-muted-foreground font-mono text-[13px]"
                  >
                    {pv()}
                  </text>
                </Show>
                <rect
                  x={lienzo() - 42}
                  y={yFila(i()) - 13}
                  width={40}
                  height={26}
                  rx="7"
                  stroke-width="1.5"
                  data-foco={foco() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={lienzo() - 22}
                  y={yFila(i())}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {v ?? ""}
                </text>
              </g>
            );
          }}
        </For>
        <Show when={curva()}>
          <path d={curva()} fill="none" stroke-width="2" class="stroke-gold" />
        </Show>
      </Show>
      <Show when={miraIndice() >= 0}>
        <Vuelo x={() => 22} y={() => yDe(miraIndice()) + FILA / 2 - 2}>
          <path d="M0 -6 L0 6 L-5 0 Z" class="fill-gold" />
        </Vuelo>
      </Show>
    </svg>
  );
}

function Renglon(props: {
  nombre: string;
  detalle?: string | undefined;
  valor: string;
  fraccion: number;
  mal: boolean;
  acierto?: boolean | undefined;
  segundo?: boolean;
}) {
  return (
    <li class="escena-estacion flex flex-col gap-1 rounded-2xl px-3 py-2">
      <div class="flex items-baseline justify-between gap-3">
        <span class="min-w-0 font-mono text-sm font-semibold">
          {props.nombre}
        </span>
        <span class="flex shrink-0 items-center gap-1 text-right type-caption">
          <Show when={props.acierto !== undefined}>
            <Show
              when={props.acierto}
              fallback={
                <XIcon aria-hidden="true" class="size-3.5 text-destructive" />
              }
            >
              <CheckIcon aria-hidden="true" class="size-3.5" />
            </Show>
          </Show>
          {props.valor}
        </span>
      </div>
      <Show when={props.detalle}>
        <span class="type-caption text-muted-foreground">{props.detalle}</span>
      </Show>
      <div class="progreso-pista relative h-2 overflow-hidden rounded-full">
        <div
          class={[
            "h-full rounded-full transition-[width] duration-300",
            props.mal ? "bg-destructive" : "progreso-hecho",
          ]}
          ref={styled(() => ({ width: `${props.fraccion * 100}%` }))}
        />
        <Show when={props.segundo}>
          <div class="absolute inset-y-0 left-1/2 w-px bg-foreground/70" />
        </Show>
      </div>
    </li>
  );
}

interface Anotada {
  id: Estrategia;
  pago: number;
  ops: number;
  acierta: boolean;
}

function Banco(props: { capitulo: "probar" | "banco" }) {
  let raiz: HTMLDivElement | undefined;
  const [reservas, setReservas] = createSignal<readonly Reserva[]>(RESERVAS);
  const [elegida, setElegida] = createSignal<Estrategia>();
  const [tablero, setTablero] = createSignal<readonly Anotada[]>([]);
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoBanco>(
    () => raiz,
    () => pasoEspera(RESERVAS),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const mejor = createMemo(() => mejorReservas(reservas()));
  const elegir = (e: Estrategia) => {
    setElegida(e);
    r.cargar(trazarEstrategia(e, reservas()));
  };
  const enviar = (texto: string) => {
    const l = leerReservas(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setReservas(l.reservas);
    setElegida(undefined);
    setTablero([]);
    r.cargar(pasoEspera(l.reservas));
  };

  createEffect(
    () => paso(),
    (p) => {
      if (p.fase !== "fin") return;
      const id = untrack(elegida);
      if (!id) return;
      const nueva = {
        id,
        pago: p.pago,
        ops: p.ops,
        acierta: p.pago === untrack(mejor).pago,
      };
      setTablero((t) => [...t.filter((x) => x.id !== id), nueva]);
    },
  );

  const lineas = (): LineaCodigo[] => {
    const e = elegida();
    if (!e) return [{ texto: "elige una estrategia" }];
    return CODIGOS[e].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  };
  const tope = () =>
    Math.max(3, ...tablero().map((t) => Math.log10(Math.max(1, t.ops))));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Estrategias"
        class="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
      >
        <For each={ORDEN_ESTRATEGIAS}>
          {(e) => (
            <button
              type="button"
              aria-pressed={elegida() === e ? "true" : "false"}
              data-activa={elegida() === e ? "" : undefined}
              class="escena-estacion min-h-11 rounded-2xl px-3 py-2 text-left type-caption focus-ring"
              onClick={() => elegir(e)}
            >
              {ESTRATEGIAS[e].nombre}
            </button>
          )}
        </For>
      </div>

      <Plano paso={paso} ancho={ancho} conTabla={false} oculta={() => false} />

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Gana" valor={String(paso().pago)} />
        <Dato nombre="Operaciones" valor={conMiles(paso().ops)} />
      </div>

      <Show when={tablero().length}>
        <ol
          aria-label="Estrategias probadas"
          class="m-0 flex list-none flex-col gap-1.5 p-0"
        >
          <For each={tablero()}>
            {(t) => (
              <Renglon
                nombre={ESTRATEGIAS[t.id].corto}
                valor={`gana ${t.pago} de ${mejor().pago}`}
                detalle={cuentaOps(t.ops)}
                fraccion={Math.log10(Math.max(1, t.ops)) / tope()}
                mal={!t.acierta}
                acierto={t.acierta}
              />
            )}
          </For>
        </ol>
        <p class="m-0 type-caption text-muted-foreground">
          La barra mide las operaciones contadas, en escala de 10 en 10. Lo
          mejor posible, {mejor().pago}, sale de probar los {mejor().revisados}{" "}
          subconjuntos.
        </p>
      </Show>

      <Show when={props.capitulo === "banco"}>
        <CampoDatos
          etiqueta="Tus reservas: inicio-fin:pago"
          inicial={textoReservas(RESERVAS)}
          accion="Cargar"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS}
        />
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

function Corrida(props: { capitulo: "regla" | "tabla" }) {
  let raiz: HTMLDivElement | undefined;
  const conTabla = props.capitulo === "tabla";
  const trazar = (rs: readonly Reserva[]) =>
    conTabla ? trazarEstrategia("tabla", rs, true) : trazarRegla(rs);
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoBanco>(
    () => raiz,
    () => trazar(RESERVAS),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculta = () => Boolean(r.espera());
  const visible = (): PasoBanco => {
    const p = paso();
    if (!oculta()) return p;
    const { salto: _s, mejorIds: _m, ...resto } = p;
    return resto;
  };
  const enviar = (texto: string) => {
    const l = leerReservas(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(l.reservas));
  };
  const lineas = () =>
    CODIGOS[conTabla ? "tabla" : "fin"].map((l) => ({
      texto: l.texto,
      activa: !oculta() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show
        when={conTabla}
        fallback={
          <div class="flex flex-wrap items-stretch gap-2">
            <Dato nombre="Gana" valor={String(paso().pago)} activa />
            <Dato nombre="Operaciones" valor={conMiles(paso().ops)} />
          </div>
        }
      >
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato
            nombre="No aceptarla"
            valor={
              oculta() || paso().no === undefined ? "·" : String(paso().no)
            }
          />
          <Dato
            nombre="Aceptarla"
            valor={oculta() ? "·" : (paso().si ?? "·")}
          />
        </div>
      </Show>

      <Plano paso={visible} ancho={ancho} conTabla={conTabla} oculta={oculta} />

      <Show when={paso().mejorIds && !oculta()}>
        <p class="m-0 type-caption text-muted-foreground">
          Dorado: lo que eligió la regla. Borde punteado: lo mejor posible.
        </p>
      </Show>

      <CampoDatos
        etiqueta="Tus reservas: inicio-fin:pago"
        inicial={textoReservas(RESERVAS)}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS.slice(0, 2)}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const CELDA_TIRA = 20;

function Oraculo() {
  let raiz: HTMLDivElement | undefined;
  const [regla, setRegla] = createSignal<Candidata>("fin");
  const [semilla, setSemilla] = createSignal(2026);
  const r = usarPasos<PasoOraculo>(
    () => raiz,
    () => trazarOraculo("fin", 2026),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const cargar = (e: Candidata, s: number) => {
    setRegla(e);
    setSemilla(s);
    r.cargar(trazarOraculo(e, s));
  };
  const lienzo = () => ancho() - 40;
  const lado = () => Math.min(16, Math.floor(lienzo() / CELDA_TIRA));
  const filasTira = Math.ceil(MARCAS_ORACULO / CELDA_TIRA);
  const lineas = () =>
    ORACULO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Estrategia a comprobar"
        class="grid grid-cols-2 gap-1.5"
      >
        <For each={CANDIDATAS}>
          {(e) => (
            <button
              type="button"
              aria-pressed={regla() === e ? "true" : "false"}
              data-activa={regla() === e ? "" : undefined}
              class="escena-estacion min-h-11 rounded-2xl px-3 py-2 text-left type-caption focus-ring"
              onClick={() => cargar(e, semilla())}
            >
              {ESTRATEGIAS[e].nombre}
            </button>
          )}
        </For>
      </div>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Entradas probadas" valor={conMiles(paso().probadas)} />
        <Dato
          nombre="Fallos"
          valor={conMiles(paso().fallos)}
          activa={paso().fallos > 0}
        />
      </div>

      <svg
        role="img"
        aria-label={`Las primeras ${MARCAS_ORACULO} entradas: ${paso().marcas.filter(Boolean).length} fallos entre las ${paso().marcas.length} ya probadas.`}
        viewBox={`0 0 ${lado() * CELDA_TIRA} ${lado() * filasTira}`}
        class="mx-auto h-auto w-full max-w-sm text-foreground"
      >
        <For each={Array.from({ length: MARCAS_ORACULO }, (_, k) => k)}>
          {(k) => {
            const x = () => (k % CELDA_TIRA) * lado();
            const y = () => Math.floor(k / CELDA_TIRA) * lado();
            const probada = () => k < paso().marcas.length;
            const falla = () => paso().marcas[k] === true;
            return (
              <g>
                <rect
                  x={x() + 1}
                  y={y() + 1}
                  width={lado() - 2}
                  height={lado() - 2}
                  rx="3"
                  class={[
                    "transition-colors duration-200",
                    falla()
                      ? "fill-destructive/20 stroke-destructive"
                      : probada()
                        ? "fill-foreground/40 stroke-transparent"
                        : "fill-transparent stroke-border",
                  ]}
                />
                <Show when={falla()}>
                  <path
                    d={`M${x() + 4} ${y() + 4} L${x() + lado() - 4} ${y() + lado() - 4} M${x() + lado() - 4} ${y() + 4} L${x() + 4} ${y() + lado() - 4}`}
                    stroke-width="1.5"
                    class="stroke-destructive"
                  />
                </Show>
              </g>
            );
          }}
        </For>
      </svg>

      <Show when={paso().filas.length}>
        <Plano
          paso={paso}
          ancho={ancho}
          conTabla={false}
          oculta={() => Boolean(r.espera())}
        />
        <p class="m-0 type-caption text-muted-foreground">
          Dorado: lo que eligió la estrategia. Borde punteado: lo mejor posible.
        </p>
      </Show>

      <button
        type="button"
        class={`${DISCRETO} self-start`}
        onClick={() => cargar(regla(), semilla() + 1)}
      >
        Otras {conMiles(ENTRADAS_ORACULO)} entradas
      </button>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const ESCALA_LOG = 16;

function Presupuesto() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoPresupuesto>(
    () => raiz,
    () => trazarPresupuesto(),
  );
  const paso = r.paso;
  const oculta = () => Boolean(r.espera());
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 1_000_000_000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError("Escribe un entero de 1 a 1000000000.");
    setError("");
    r.cargar(trazarPresupuesto(l.valores[0]!));
  };
  const lineas = () =>
    PRESUPUESTO.map((texto) => ({ texto, activa: !oculta() }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Tamaño n" valor={conMiles(paso().n)} activa />
        <Dato nombre="Operaciones por segundo" valor="10⁸" />
      </div>

      <ol
        aria-label="Costo de cada clase con este tamaño"
        class="m-0 flex list-none flex-col gap-1.5 p-0"
      >
        <For each={paso().filas}>
          {(f) => (
            <Renglon
              nombre={f.nombre}
              detalle={`${f.uso} · ${oculta() ? "?" : f.ops}`}
              valor={oculta() ? "?" : f.tiempo}
              fraccion={oculta() ? 0 : Math.min(1, f.log10 / ESCALA_LOG)}
              mal={!f.cabe}
              acierto={oculta() ? undefined : f.cabe}
              segundo
            />
          )}
        </For>
      </ol>
      <p class="m-0 type-caption text-muted-foreground">
        Una estimación con 10⁸ operaciones simples por segundo. La raya marca un
        segundo, y la escala sube de 10 en 10. Hasta unos 2 segundos cuenta como
        que cabe.
      </p>

      <CampoDatos
        etiqueta="Tu n"
        inicial="1000"
        accion="Calcular"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "22", texto: "22" },
          { nombre: "3000", texto: "3000" },
          { nombre: "200000", texto: "200000" },
        ]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

export default function EscenaBanco(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <>
      {c === "oraculo" ? (
        <Oraculo />
      ) : c === "presupuesto" ? (
        <Presupuesto />
      ) : c === "regla" || c === "tabla" ? (
        <Corrida capitulo={c} />
      ) : (
        <Banco capitulo={c} />
      )}
    </>
  );
}
