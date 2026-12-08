/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros, type Limites } from "@lib/study/escenas/alg-entrada";
import {
  leerConObjetivo,
  num,
  trazarInvarianteTabla,
  trazarLento,
  trazarOrdenTabla,
  trazarPar,
  trazarPruebaPar,
  trazarRangos,
  trazarTabla,
  type FaseLibreta,
  type PasoLibreta,
} from "@lib/study/escenas/hash-aplicado";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  | "lento"
  | "tabla"
  | "invariante"
  | "orden"
  | "conjunto"
  | "par"
  | "antes"
  | "prueba-par"
  | "rangos";

type Codigo = { texto: string; fases?: readonly FaseLibreta[] }[];

const LENTO: Codigo = [
  { texto: "función contar_lento(a):" },
  { texto: "    vistos ← lista vacía", fases: ["inicio"] },
  { texto: "    cuentas ← lista vacía", fases: ["inicio"] },
  { texto: "    para cada x en a:", fases: ["lee"] },
  { texto: "        i ← posición de x en vistos, o nada", fases: ["compara"] },
  { texto: "        si i = nada:" },
  { texto: "            agregar x a vistos", fases: ["nuevo"] },
  { texto: "            agregar 1 a cuentas", fases: ["nuevo"] },
  { texto: "        si no:" },
  { texto: "            cuentas[i] ← cuentas[i] + 1", fases: ["repite"] },
];

const TABLA: Codigo = [
  { texto: "función contar(a):" },
  {
    texto: "    cuentas ← tabla vacía   # clave: valor; dato: veces",
    fases: ["inicio"],
  },
  {
    texto: "    orden ← lista vacía     # primera aparición",
    fases: ["inicio"],
  },
  { texto: "    para cada x en a:", fases: ["lee"] },
  { texto: "        si x no está en cuentas:", fases: ["lee"] },
  { texto: "            cuentas[x] ← 0", fases: ["nuevo"] },
  { texto: "            agregar x a orden", fases: ["nuevo"] },
  { texto: "        cuentas[x] ← cuentas[x] + 1", fases: ["nuevo", "repite"] },
  { texto: "    devolver (orden, cuentas)", fases: ["fin"] },
];

const CONJUNTO: Codigo = [
  { texto: "función deduplicar(a):" },
  { texto: "    vistos ← conjunto vacío", fases: ["inicio"] },
  { texto: "    salida ← lista vacía", fases: ["inicio"] },
  { texto: "    para cada x en a:", fases: ["lee"] },
  { texto: "        si x no está en vistos:", fases: ["lee", "repite"] },
  { texto: "            agregar x a vistos", fases: ["nuevo"] },
  { texto: "            agregar x a salida", fases: ["nuevo"] },
  { texto: "    devolver salida", fases: ["fin"] },
];

const ORDEN: Codigo = [
  { texto: "# lo que parece bastar:" },
  { texto: "para c desde 0 hasta t.m − 1:", fases: ["abre", "casilla"] },
  { texto: "    imprimir las claves de t.cubetas[c]", fases: ["casilla"] },
  { texto: "" },
  { texto: "# lo que da el orden de llegada:" },
  { texto: "para cada x en orden:", fases: ["fin"] },
  { texto: "    imprimir x y cuentas[x]", fases: ["fin"] },
];

const parCodigo = (error: boolean): Codigo => [
  { texto: "función par_con_suma(a, k):" },
  {
    texto: "    vistos ← tabla vacía   # clave: valor; dato: su posición",
    fases: ["inicio"],
  },
  { texto: "    para i desde 0 hasta longitud(a) − 1:", fases: ["lee"] },
  { texto: "        c ← k − a[i]", fases: ["lee"] },
  ...(error
    ? [
        {
          texto: "        vistos[a[i]] ← i      # antes de buscar",
          fases: ["guarda"] as const,
        },
      ]
    : []),
  { texto: "        si c está en vistos:", fases: ["busca"] },
  { texto: "            devolver (vistos[c], i)", fases: ["halla"] },
  ...(error
    ? []
    : [{ texto: "        vistos[a[i]] ← i", fases: ["guarda"] as const }]),
  { texto: "    devolver nada", fases: ["fin"] },
];

const RANGOS: Codigo = [
  { texto: "función rango(t, desde, hasta):" },
  { texto: "    para c desde 0 hasta t.m − 1:", fases: ["abre", "casilla"] },
  { texto: "        para cada clave en t.cubetas[c]:", fases: ["casilla"] },
  { texto: "            si desde ≤ clave ≤ hasta:", fases: ["casilla"] },
  { texto: "                agregar clave a salida" },
  { texto: "    devolver salida", fases: ["fin"] },
];

const LECTURAS = "7, 2, 7, 5, 2, 7, 9, 5, 7";
const CONTAR: Limites = { min: 0, max: 99, largoMin: 2 };
const PAR: Limites = { min: -99, max: 99, largoMin: 2, largoMax: 10 };

const CAPITULOS: Record<
  Capitulo,
  {
    inicial: string;
    etiqueta: string;
    ejemplos: { nombre: string; texto: string }[];
    tabla: string;
  }
> = {
  lento: {
    inicial: "7, 2, 5, 9, 2, 7",
    etiqueta: "Tus lecturas",
    ejemplos: [
      { nombre: "Todas distintas", texto: "1, 2, 3, 4, 5, 6, 7, 8, 9" },
      { nombre: "Siempre la misma", texto: "4, 4, 4, 4, 4, 4" },
    ],
    tabla: "vistos y cuentas: dos listas",
  },
  tabla: {
    inicial: LECTURAS,
    etiqueta: "Tus lecturas",
    ejemplos: [
      { nombre: "Todas distintas", texto: "1, 2, 3, 4, 5, 6, 7, 8, 9" },
      { nombre: "Siempre la misma", texto: "4, 4, 4, 4, 4, 4" },
    ],
    tabla: "cuentas: una tabla",
  },
  invariante: {
    inicial: "7, 2, 7, 5",
    etiqueta: "Tus lecturas",
    ejemplos: [{ nombre: "Sin repetidos", texto: "1, 2, 3" }],
    tabla: "cuentas: una tabla",
  },
  orden: {
    inicial: LECTURAS,
    etiqueta: "Tus lecturas",
    ejemplos: [
      { nombre: "Números pequeños", texto: "3, 1, 2" },
      { nombre: "Dos en una casilla", texto: "4, 12, 6" },
      { nombre: "La tabla crece", texto: "20, 3, 11, 7, 30, 15, 2" },
    ],
    tabla: "cuentas: una tabla",
  },
  conjunto: {
    inicial: LECTURAS,
    etiqueta: "Tus lecturas",
    ejemplos: [{ nombre: "Sin repetidos", texto: "1, 2, 3" }],
    tabla: "vistos: un conjunto",
  },
  par: {
    inicial: "3, 8, 5, 1, 6 / 9",
    etiqueta: "Valores / k",
    ejemplos: [
      { nombre: "El saldo de 18", texto: "4, 11, 9, 7, 2 / 18" },
      { nombre: "Sin par", texto: "2, 4, 6 / 5" },
      { nombre: "Con negativos", texto: "-3, 8, 12, 5 / 9" },
    ],
    tabla: "vistos: valor → posición",
  },
  antes: {
    inicial: "5, 3, 7 / 10",
    etiqueta: "Valores / k",
    ejemplos: [{ nombre: "Dos cincos", texto: "5, 5 / 10" }],
    tabla: "vistos: valor → posición",
  },
  "prueba-par": {
    inicial: "3, 8, 5, 1, 6 / 9",
    etiqueta: "Valores / k",
    ejemplos: [{ nombre: "Sin par", texto: "2, 4, 6 / 5" }],
    tabla: "vistos: valor → posición",
  },
  rangos: {
    inicial: "12, 40, 7, 18, 33, 25, 3, 16",
    etiqueta: "Tus claves",
    ejemplos: [{ nombre: "Pocas en el rango", texto: "11, 90, 60, 75, 44" }],
    tabla: "La tabla",
  },
};

function trazar(
  capitulo: Capitulo,
  texto: string,
  error: boolean,
): { pasos: PasoLibreta[] } | { fallo: string } {
  const conObjetivo =
    capitulo === "par" || capitulo === "antes" || capitulo === "prueba-par";
  if (conObjetivo) {
    const l = leerConObjetivo(texto, PAR);
    if (!l.ok) return { fallo: l.error };
    return {
      pasos:
        capitulo === "prueba-par"
          ? trazarPruebaPar(l.valores, l.k)
          : trazarPar(l.valores, l.k, { error: capitulo === "antes" && error }),
    };
  }
  const l = leerNumeros(texto, CONTAR);
  if (!l.ok) return { fallo: l.error };
  const a = l.valores;
  if (capitulo === "lento") return { pasos: trazarLento(a) };
  if (capitulo === "invariante") return { pasos: trazarInvarianteTabla(a) };
  if (capitulo === "orden") return { pasos: trazarOrdenTabla(a) };
  if (capitulo === "rangos") return { pasos: trazarRangos(a) };
  return { pasos: trazarTabla(a, { conjunto: capitulo === "conjunto" }) };
}

const CINTA_Y = 18;
const CINTA_ALTO = 44;
const PANEL_Y = 106;
const CABEZA = 40;
const FICHA_ALTO = 40;
const CADENA_ALTO = 30;
const ANGOSTO = 520;

export default function EscenaLibreta(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const conf = CAPITULOS[props.capitulo];
  const [error, setError] = createSignal("");
  const [conError, setConError] = createSignal(true);
  let datos = conf.inicial;
  const primero = trazar(props.capitulo, conf.inicial, conError());
  const r = usarPasos<PasoLibreta>(
    () => raiz,
    () => ("pasos" in primero ? primero.pasos : []),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().a.length;
  const celda = () => Math.min(56, lienzo() / n());
  const xCelda = (k: number) => (lienzo() - celda() * n()) / 2 + k * celda();
  const conPar =
    props.capitulo === "par" ||
    props.capitulo === "antes" ||
    props.capitulo === "prueba-par";
  const soloClave =
    props.capitulo === "conjunto" || props.capitulo === "rangos";
  const anchoFicha = () => (conPar ? 76 : soloClave ? 48 : 64);
  const porFila = () =>
    Math.max(1, Math.floor((lienzo() - 16) / (anchoFicha() + 6)));

  const caja = createMemo(() => {
    const abierta = r.pasos().find((p) => p.casillas)?.casillas;
    const claves = Math.max(...r.pasos().map((p) => p.renglones.length), 1);
    const filas = Math.ceil(claves / porFila());
    const alLista = CABEZA + filas * (FICHA_ALTO + 6) + 4;
    if (!abierta)
      return { columnas: 0, filas: 0, ranura: 0, fondo: alLista, anchoC: 0 };
    const columnas = lienzo() < ANGOSTO ? Math.min(8, abierta.m) : abierta.m;
    const hileras = Math.ceil(abierta.m / columnas);
    const mayor = Math.max(1, ...abierta.cubetas.map((c) => c.length));
    const ranura = 24 + mayor * CADENA_ALTO;
    return {
      columnas,
      filas: hileras,
      ranura,
      anchoC: (lienzo() - 12) / columnas,
      fondo: Math.max(alLista, CABEZA + hileras * (ranura + 6) + 2),
    };
  });
  const finPanel = () => PANEL_Y + caja().fondo;
  const conLista = createMemo(() => r.pasos().some((p) => p.rotuloLista));
  const alto = () => finPanel() + (conLista() ? 72 : 8);

  const enCasilla = (c: number) => {
    const columnas = caja().columnas;
    return {
      x: 6 + (c % columnas) * caja().anchoC,
      y: PANEL_Y + CABEZA + Math.floor(c / columnas) * (caja().ranura + 6),
    };
  };
  const lugar = (clave: number) => {
    const abierta = paso().casillas;
    if (abierta) {
      const c = abierta.cubetas.findIndex((b) => b.includes(clave));
      const hondo = Math.max(0, abierta.cubetas[c]?.indexOf(clave) ?? 0);
      const base = enCasilla(Math.max(0, c));
      return { x: base.x + 4, y: base.y + 22 + hondo * CADENA_ALTO };
    }
    const k = Math.max(
      0,
      paso().renglones.findIndex((x) => x.clave === clave),
    );
    return {
      x: 8 + (k % porFila()) * (anchoFicha() + 6),
      y: PANEL_Y + CABEZA + Math.floor(k / porFila()) * (FICHA_ALTO + 6),
    };
  };
  const anchoEn = () =>
    paso().casillas ? Math.min(52, caja().anchoC - 8) : anchoFicha();
  const altoEn = () => (paso().casillas ? CADENA_ALTO - 4 : FICHA_ALTO);
  const textoDe = (clave: number) => {
    const c = paso().renglones.find((x) => x.clave === clave);
    if (soloClave || paso().casillas || !c) return num(clave);
    return conPar ? `${num(clave)} → ${c.dato}` : `${clave}: ${c.dato}`;
  };

  const claves = () => paso().renglones.map((x) => x.clave);
  const fichaX = () => {
    const f = paso().ficha;
    if (!f) return xCelda(Math.min(paso().i, n() - 1)) + celda() / 2;
    if (f.lugar === "cinta") return xCelda(paso().i) + celda() / 2;
    if (f.lugar === "tabla") return lienzo() - 34;
    return lugar(f.valor).x + anchoEn() / 2;
  };
  const fichaY = () => {
    const f = paso().ficha;
    if (!f || f.lugar === "cinta") return 86;
    if (f.lugar === "tabla") return PANEL_Y + 14;
    return lugar(f.valor).y - 2;
  };
  const listaCelda = () =>
    Math.min(
      48,
      lienzo() / Math.max(1, Math.max(...r.pasos().map((p) => p.lista.length))),
    );

  const cargar = (texto: string) => {
    const t = trazar(props.capitulo, texto, conError());
    if ("fallo" in t) return setError(t.fallo);
    setError("");
    datos = texto;
    r.cargar(t.pasos);
  };
  const codigo = () => {
    switch (props.capitulo) {
      case "lento":
        return LENTO;
      case "tabla":
      case "invariante":
        return TABLA;
      case "conjunto":
        return CONJUNTO;
      case "orden":
        return ORDEN;
      case "rangos":
        return RANGOS;
      case "antes":
        return parCodigo(conError());
      default:
        return parCodigo(false);
    }
  };
  const lineas = () =>
    codigo().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={`Array de ${n()} valores, ${paso().recorrido} ya leídos. La tabla guarda ${paso().renglones.length} claves.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={paso().a}>
          {(v, k) => (
            <g>
              <text
                x={xCelda(k()) + celda() / 2}
                y={12}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {k()}
              </text>
              <rect
                x={xCelda(k()) + 1.5}
                y={CINTA_Y}
                width={celda() - 3}
                height={CINTA_ALTO}
                rx="8"
                stroke-width="1.5"
                data-foco={paso().marcas.includes(k()) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={xCelda(k()) + celda() / 2}
                y={CINTA_Y + CINTA_ALTO / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[15px] font-semibold sm:text-[17px]"
              >
                {num(v)}
              </text>
            </g>
          )}
        </For>
        <rect
          x={xCelda(0) + 1.5}
          y={CINTA_Y + CINTA_ALTO + 3}
          width={Math.max(0, celda() * paso().recorrido - 3)}
          height={5}
          rx="2.5"
          class="fill-gold transition-[width] duration-300"
        />

        <rect
          x={0.75}
          y={PANEL_Y}
          width={lienzo() - 1.5}
          height={caja().fondo}
          rx="14"
          stroke-width="1"
          class="fill-foreground/5 stroke-border"
        />
        <text
          x={12}
          y={PANEL_Y + 18}
          class="fill-muted-foreground font-mono text-[13px]"
        >
          {paso().casillas
            ? `Por dentro: ${paso().casillas!.m} casillas`
            : conf.tabla}
        </text>

        <Show when={paso().casillas} keyed>
          {(abierta) => (
            <For each={abierta.cubetas.map((_, c) => c)}>
              {(c) => {
                const donde = () => enCasilla(c);
                return (
                  <g>
                    <rect
                      x={donde().x + 1}
                      y={donde().y}
                      width={caja().anchoC - 2}
                      height={caja().ranura}
                      rx="8"
                      stroke-width="1.5"
                      data-foco={paso().casillaFoco === c ? "" : undefined}
                      class="escena-cubeta transition-colors duration-200"
                    />
                    <text
                      x={donde().x + caja().anchoC / 2}
                      y={donde().y + 15}
                      text-anchor="middle"
                      class="fill-muted-foreground font-mono text-[12px]"
                    >
                      {c}
                    </text>
                  </g>
                );
              }}
            </For>
          )}
        </Show>

        <For each={claves()}>
          {(clave) => (
            <Vuelo x={() => lugar(clave).x} y={() => lugar(clave).y}>
              <rect
                width={anchoEn()}
                height={altoEn()}
                rx="8"
                stroke-width="1.5"
                data-foco={paso().foco === clave ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={anchoEn() / 2}
                y={altoEn() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[14px] font-semibold"
              >
                {textoDe(clave)}
              </text>
            </Vuelo>
          )}
        </For>

        <Vuelo
          x={fichaX}
          y={fichaY}
          class={paso().ficha ? "opacity-100" : "opacity-0"}
        >
          <rect
            x={-18}
            y={-12}
            width={36}
            height={24}
            rx="12"
            stroke-width="2"
            class="fill-card stroke-gold"
          />
          <text
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            {paso().ficha ? num(paso().ficha!.valor) : ""}
          </text>
        </Vuelo>

        <Show when={conLista()}>
          <text
            x={0}
            y={finPanel() + 20}
            class="fill-muted-foreground font-mono text-[13px]"
          >
            {paso().rotuloLista}
          </text>
          <For each={paso().lista.map((v, k) => ({ v, k }))}>
            {(e) => (
              <g>
                <rect
                  x={e.k * listaCelda() + 1.5}
                  y={finPanel() + 28}
                  width={listaCelda() - 3}
                  height={36}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={paso().listaMarcas?.includes(e.k) ? "" : undefined}
                  class="escena-cubeta"
                />
                <text
                  x={e.k * listaCelda() + listaCelda() / 2}
                  y={finPanel() + 46}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {num(e.v)}
                </text>
              </g>
            )}
          </For>
        </Show>
      </svg>

      <Show when={props.capitulo === "antes"}>
        <label class="flex min-h-11 items-center gap-2 type-caption">
          <input
            type="checkbox"
            checked={conError()}
            onChange={(e) => {
              setConError(e.currentTarget.checked);
              cargar(datos);
            }}
          />
          Guardar antes de buscar (el error)
        </label>
      </Show>

      <CampoDatos
        etiqueta={conf.etiqueta}
        inicial={conf.inicial}
        accion="Ejecutar"
        error={error}
        alEnviar={cargar}
        ejemplos={conf.ejemplos}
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
