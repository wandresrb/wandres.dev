/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  EJEMPLO,
  EJEMPLO_K,
  EJEMPLO_SEMILLA,
  leerCaso,
  trazarCarriles,
  trazarVegas,
  type Carril,
  type FaseVegas,
  type ModoParticion,
  type Pieza,
} from "@lib/study/escenas/aleatorizados";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "vuelta" | "iguales" | "semillas";

type Linea = { texto: string; fases?: readonly FaseVegas[] };

const TRES: Linea[] = [
  { texto: "función seleccionar(a, k):" },
  { texto: "    p ← un valor de a elegido al azar", fases: ["moneda"] },
  { texto: "    menores ← los valores de a menores que p", fases: ["parte"] },
  { texto: "    iguales ← los valores de a iguales a p", fases: ["parte"] },
  { texto: "    mayores ← los valores de a mayores que p", fases: ["parte"] },
  { texto: "    si k ≤ longitud(menores):", fases: ["decide"] },
  { texto: "        devolver seleccionar(menores, k)", fases: ["sigue"] },
  {
    texto: "    si k ≤ longitud(menores) + longitud(iguales):",
    fases: ["decide"],
  },
  { texto: "        devolver p", fases: ["fin"] },
  { texto: "    devolver seleccionar(mayores, k − …)", fases: ["sigue"] },
];

const DOS: Linea[] = [
  { texto: "función seleccionar(a, k):" },
  { texto: "    p ← un valor de a elegido al azar", fases: ["moneda"] },
  { texto: "    menores ← los valores menores que p", fases: ["parte"] },
  { texto: "    resto ← los demás, iguales incluidos", fases: ["parte"] },
  { texto: "    si k ≤ longitud(menores):", fases: ["decide"] },
  { texto: "        devolver seleccionar(menores, k)", fases: ["sigue"] },
  { texto: "    si k = longitud(menores) + 1:", fases: ["decide"] },
  { texto: "        devolver p", fases: ["fin"] },
  { texto: "    devolver seleccionar(resto, k − …)", fases: ["sigue"] },
];

const OCHO = [
  { texto: "para cada semilla de las 8:" },
  { texto: "    fijar las monedas con esa semilla" },
  { texto: "    devolver seleccionar(a, k)" },
];

const LARGO = 12;
const PIEZA = 30;
const Y_JUEGO = 24;
const Y_MONTONES = 92;

const MONTONES = ["menores", "iguales", "mayores"] as const;
const INICIO_IGUALES = { a: [5, 5, 5, 5, 5, 5], k: 6, semilla: 2 };

function Bandejas(props: { capitulo: "vuelta" | "iguales" }) {
  let raiz: HTMLDivElement | undefined;
  const conIguales = props.capitulo === "iguales";
  const [error, setError] = createSignal("");
  const [modo, setModo] = createSignal<ModoParticion>("tres");
  const inicial = conIguales
    ? INICIO_IGUALES
    : { a: EJEMPLO, k: EJEMPLO_K, semilla: EJEMPLO_SEMILLA };
  const [caso, setCaso] = createSignal(inicial);
  const trazar = () => {
    const { a, k, semilla } = caso();
    return trazarVegas(a, k, semilla, modo());
  };
  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const hueco = 8;
  const anchoMonton = () => (W() - 2 * hueco) / 3;
  const xMonton = (k: number) => k * (anchoMonton() + hueco);
  const porFila = () =>
    Math.max(2, Math.floor((anchoMonton() - 8) / (PIEZA + 2)));
  const altoMonton = () =>
    34 + Math.ceil(paso().piezas.length / porFila()) * (PIEZA + 2);
  const ySuelo = () => Y_MONTONES + altoMonton() + 30;
  const celdaJuego = () => Math.min(PIEZA + 12, W() / LARGO);
  const celdaSuelo = () => W() / LARGO;
  const enJuego = createMemo(
    () => paso().piezas.filter((p) => p.zona === "juego").length,
  );

  const lugar = (p: Pieza) => {
    if (p.zona === "juego") {
      const c = celdaJuego();
      return {
        x: (W() - c * enJuego()) / 2 + p.orden * c + c / 2,
        y: Y_JUEGO + PIEZA / 2,
      };
    }
    if (p.zona === "fuera")
      return {
        x: p.orden * celdaSuelo() + celdaSuelo() / 2,
        y: ySuelo() + PIEZA / 2,
      };
    const k = MONTONES.indexOf(p.zona);
    const col = p.orden % porFila();
    const fila = Math.floor(p.orden / porFila());
    return {
      x: xMonton(k) + 6 + col * (PIEZA + 2) + PIEZA / 2,
      y: Y_MONTONES + 28 + fila * (PIEZA + 2) + PIEZA / 2,
    };
  };

  const enviar = (texto: string) => {
    const l = leerCaso(texto, caso().semilla, true);
    if (!l.ok) return setError(l.error);
    setError("");
    setCaso(l);
    r.cargar(trazar());
  };
  const alternar = () => {
    setModo(modo() === "tres" ? "dos" : "tres");
    r.cargar(trazar());
  };
  const lineas = () =>
    (modo() === "tres" ? TRES : DOS).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const nombreMonton = (m: (typeof MONTONES)[number]) =>
    modo() === "dos" && m === "mayores"
      ? "resto"
      : modo() === "dos" && m === "iguales"
        ? "pivote"
        : m;
  const aDato = (a: readonly number[]) => a.join(" ");

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="k"
          valor={String(paso().k)}
          activa={paso().fase === "decide"}
        />
        <Dato
          nombre="En juego"
          valor={String(
            enJuego() || paso().piezas.filter((p) => p.zona !== "fuera").length,
          )}
        />
        <Dato nombre="Vuelta" valor={String(paso().vuelta)} />
        <Dato
          nombre="Comparaciones"
          valor={String(paso().comparaciones)}
          activa
        />
      </div>

      <svg
        role="img"
        aria-label={`Vuelta ${paso().vuelta}: buscas el puesto ${paso().k} entre los valores en juego. ${paso().piezas.filter((p) => p.zona === "fuera").length} valores descartados.`}
        viewBox={`0 0 ${W()} ${ySuelo() + 40}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={14} class="fill-muted-foreground text-[12px]">
          En juego
        </text>
        <For each={MONTONES}>
          {(m, k) => (
            <g>
              <rect
                x={xMonton(k())}
                y={Y_MONTONES}
                width={anchoMonton()}
                height={altoMonton()}
                rx="12"
                stroke-width="1.5"
                data-foco={paso().lado === m ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={xMonton(k()) + anchoMonton() / 2}
                y={Y_MONTONES + 18}
                text-anchor="middle"
                class="fill-muted-foreground text-[12px]"
              >
                {nombreMonton(m)}
              </text>
            </g>
          )}
        </For>
        <text x={0} y={ySuelo() - 8} class="fill-muted-foreground text-[12px]">
          Descartados
        </text>
        <For each={paso().piezas.map((p) => p.id)}>
          {(id) => {
            const p = () => paso().piezas[id]!;
            const lado = () =>
              p().zona === "fuera"
                ? celdaSuelo() - 2
                : p().zona === "juego"
                  ? Math.min(PIEZA - 2, celdaJuego() - 2)
                  : PIEZA - 2;
            return (
              <Vuelo x={() => lugar(p()).x} y={() => lugar(p()).y}>
                <g class={p().zona === "fuera" ? "opacity-40" : ""}>
                  <rect
                    x={-lado() / 2}
                    y={-(PIEZA - 2) / 2}
                    width={lado()}
                    height={PIEZA - 2}
                    rx="7"
                    stroke-width="1.5"
                    data-foco={p().pivote || p().respuesta ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[13px] font-semibold"
                  >
                    {p().valor}
                  </text>
                </g>
              </Vuelo>
            );
          }}
        </For>
      </svg>

      <Show when={conIguales}>
        <button
          type="button"
          aria-pressed={modo() === "dos" ? "true" : "false"}
          class={modo() === "dos" ? PRINCIPAL : BOTON}
          onClick={alternar}
        >
          {modo() === "dos"
            ? "Volver a tres partes"
            : "Quitar el montón de iguales"}
        </button>
      </Show>

      <CampoDatos
        etiqueta="Tu array ; k ; semilla"
        inicial={`${aDato(inicial.a)}; ${inicial.k}; ${inicial.semilla}`}
        accion="Lanzar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          conIguales
            ? [
                { nombre: "Cuatro cincos", texto: "5 5 5 5; 4; 2" },
                {
                  nombre: "Casi todos iguales",
                  texto: "5 5 5 1 5 5 9 5; 8; 3",
                },
              ]
            : [
                { nombre: "Otra semilla", texto: "7 2 9 4 1 8 5; 4; 1" },
                { nombre: "Con repetidos", texto: "3 1 3 3 2 3; 4; 5" },
              ]
        }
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

const ALTO_CARRIL = 30;
const DERECHA = 76;
const IZQUIERDA = 30;

function Carriles() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarCarriles(EJEMPLO, EJEMPLO_K, 1),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const mayorCosto = () => {
    const todos = r.pasos().at(-1)!.carriles;
    return Math.max(...todos.map(sumaLargos));
  };
  const sumaLargos = (c: Carril) => c.tamanos.reduce((s, m) => s + m, 0);
  const escala = () => (W() - DERECHA - IZQUIERDA) / mayorCosto();
  const enviar = (texto: string) => {
    const l = leerCaso(texto, 1, true);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarCarriles(l.a, l.k, l.semilla));
  };
  const lineas = () =>
    OCHO.map((l, k) => ({ texto: l.texto, activa: !r.espera() && k === 2 }));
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
        aria-label={`${paso().carriles.length} corridas de la misma entrada. Cada una muestra sus vueltas y su respuesta.`}
        viewBox={`0 0 ${W()} ${ALTO_CARRIL * 8 + 24}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={12} class="fill-muted-foreground text-[12px]">
          Semilla y vueltas
        </text>
        <text
          x={W()}
          y={12}
          text-anchor="end"
          class="fill-muted-foreground text-[12px]"
        >
          Respuesta
        </text>
        <For keyed={false} each={paso().carriles}>
          {(c, i) => {
            const y = () => 24 + i * ALTO_CARRIL;
            const trozos = () => {
              let x = IZQUIERDA;
              return c().tamanos.map((m) => {
                const w = m * escala();
                const t = { x, w };
                x += w;
                return t;
              });
            };
            return (
              <g>
                <text
                  x={0}
                  y={y() + 15}
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {c().semilla}
                </text>
                <For keyed={false} each={trozos()}>
                  {(t) => (
                    <rect
                      x={t().x}
                      y={y() + 2}
                      width={Math.max(2, t().w - 2)}
                      height={ALTO_CARRIL - 10}
                      rx="4"
                      class="fill-foreground/30"
                    />
                  )}
                </For>
                <rect
                  x={W() - 34}
                  y={y() + 1}
                  width={34}
                  height={ALTO_CARRIL - 8}
                  rx="7"
                  stroke-width="1.5"
                  data-foco=""
                  class="escena-cubeta"
                />
                <text
                  x={W() - 17}
                  y={y() + 16}
                  text-anchor="middle"
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {c().respuesta}
                </text>
              </g>
            );
          }}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada bloque es una vuelta, y su largo, los valores que aún estaban en
        juego.
      </p>
      <CampoDatos
        etiqueta="Tu array ; k ; primera semilla"
        inicial="7 2 9 4 1 8 5; 4; 1"
        accion="Correr ocho"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          {
            nombre: "Doce valores",
            texto: "12 3 7 1 9 4 11 2 8 6 10 5; 6; 20",
          },
          { nombre: "Con repetidos", texto: "4 4 2 9 4 1; 3; 8" },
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

export default function EscenaVegas(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo !== "semillas"} fallback={<Carriles />}>
      <Bandejas capitulo={props.capitulo as "vuelta" | "iguales"} />
    </Show>
  );
}
