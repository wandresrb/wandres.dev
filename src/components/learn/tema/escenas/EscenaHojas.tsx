/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  peorBinaria,
  trazarBrecha,
  trazarConsulta,
  trazarHojas,
  trazarModelo,
  trazarOrdenar,
  type PasoBrecha,
  type PasoConsulta,
  type PasoHojas,
  type PasoModelo,
  type PasoOrdenar,
} from "@lib/study/escenas/cotas-inferiores";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { Pulsable, RAIZ } from "./cotas-partes";

export type Capitulo =
  "brecha" | "consulta" | "hojas" | "buscar" | "ordenar" | "modelo";

const CONTAR = [
  "función mínimo(R, k):  # R resultados",
  "    q ← 0",
  "    historias ← 1",
  "    mientras historias < R:",
  "        historias ← historias × k",
  "        q ← q + 1",
  "    devolver q",
];

const BINARIA: { texto: string; fases?: readonly PasoBrecha["fase"][] }[] = [
  { texto: "función buscar(a, t):" },
  { texto: "    lo ← 0" },
  { texto: "    hi ← longitud(a) − 1" },
  { texto: "    mientras lo ≤ hi:", fases: ["binaria"] },
  { texto: "        mid ← ⌊(lo + hi) / 2⌋", fases: ["binaria"] },
  { texto: "        si a[mid] = t: devolver mid", fases: ["binaria"] },
  { texto: "        si a[mid] < t: lo ← mid + 1", fases: ["binaria"] },
  { texto: "        si no: hi ← mid − 1", fases: ["binaria"] },
  { texto: "    devolver nada" },
  { texto: "# cota: 2^q ≥ n + 1", fases: ["cota", "cerrado"] },
];

const CONSULTA = [
  "función adivinar():",
  "    lo ← 0",
  "    hi ← 3",
  "    mientras lo < hi:",
  "        m ← ⌊(lo + hi) / 2⌋  # gratis",
  "        si consulta(x ≤ m):  # cuesta 1",
  "            hi ← m",
  "        si no:",
  "            lo ← m + 1",
  "    devolver lo",
];

const MODELO = [
  "# el conteo no compara: usa v como índice",
  "función conteo(a, k):",
  "    cuenta ← k ceros",
  "    para cada v en a:",
  "        cuenta[v] ← cuenta[v] + 1",
  "    escribir cada v, cuenta[v] veces",
];

const leer = (texto: string, min: number, max: number) =>
  leerNumeros(texto, { min, max, largoMin: 1, largoMax: 1 });

function Brecha() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoBrecha>(
    () => raiz,
    () => trazarBrecha(1000),
  );
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const paso = r.paso;
  const MARGEN = 8;
  const xDe = (v: number) =>
    MARGEN +
    (Math.log10(Math.max(1, v)) / Math.log10(paso().n)) * (W() - 2 * MARGEN);
  const marcas = () => {
    const out: number[] = [];
    for (let v = 1; v <= paso().n; v *= 10) out.push(v);
    return out;
  };
  const EJE = 92;
  const enviar = (texto: string) => {
    const l = leer(texto, 8, 2000);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarBrecha(l.valores[0]!));
  };
  const lineas = () =>
    BINARIA.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const anclaDe = (x: number) =>
    x > W() - 70 ? "end" : x < 70 ? "start" : "middle";

  const Marca = (props: {
    valor: () => number;
    y: number;
    nombre: string;
    gold?: boolean;
  }) => (
    <g>
      <line
        x1={xDe(props.valor())}
        x2={xDe(props.valor())}
        y1={props.y + 4}
        y2={EJE}
        stroke-width="2"
        class={props.gold ? "stroke-gold" : "stroke-foreground"}
      />
      <text
        x={xDe(props.valor())}
        y={props.y}
        text-anchor={anclaDe(xDe(props.valor()))}
        class="fill-current font-mono text-[13px] font-semibold"
      >
        {props.nombre} {props.valor()}
      </text>
    </g>
  );

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Cuesta el mejor algoritmo"
          valor={String(paso().binaria ?? paso().lineal)}
          activa={paso().fase === "binaria"}
        />
        <Dato
          nombre="Exige el problema"
          valor={paso().cota === undefined ? "?" : String(paso().cota)}
          activa={paso().fase === "cota"}
        />
      </div>
      <svg
        role="img"
        aria-label={`Regla de comparaciones. Un algoritmo cuesta ${paso().binaria ?? paso().lineal}. ${paso().cota === undefined ? "La cota aún no se conoce." : `El problema exige ${paso().cota}.`}`}
        viewBox={`0 0 ${W()} 148`}
        class="h-auto w-full text-foreground"
      >
        <Show when={paso().cota !== undefined && paso().binaria !== undefined}>
          <rect
            x={xDe(paso().cota ?? 1)}
            y={EJE - 5}
            width={Math.max(
              0,
              xDe(paso().binaria ?? 1) - xDe(paso().cota ?? 1),
            )}
            height={10}
            class="fill-gold/40"
          />
        </Show>
        <line
          x1={MARGEN}
          x2={W() - MARGEN}
          y1={EJE}
          y2={EJE}
          stroke-width="1.5"
          class="stroke-border"
        />
        <For each={marcas()}>
          {(v) => (
            <g>
              <line
                x1={xDe(v)}
                x2={xDe(v)}
                y1={EJE - 4}
                y2={EJE + 4}
                class="stroke-muted-foreground"
              />
              <text
                x={xDe(v)}
                y={EJE + 20}
                text-anchor={anclaDe(xDe(v))}
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {v}
              </text>
            </g>
          )}
        </For>
        <Marca valor={() => paso().lineal} y={16} nombre="uno por uno" />
        <Show when={paso().binaria !== undefined}>
          <Marca valor={() => paso().binaria ?? 1} y={48} nombre="binaria" />
        </Show>
        <Show when={paso().cota !== undefined}>
          <Vuelo x={() => xDe(paso().cota ?? 1)} y={() => EJE + 24}>
            <path d="M0 -8 L7 4 L-7 4 Z" class="fill-gold" />
          </Vuelo>
          <text
            x={xDe(paso().cota ?? 1)}
            y={EJE + 48}
            text-anchor={anclaDe(xDe(paso().cota ?? 1))}
            class="fill-current font-mono text-[13px] font-semibold"
          >
            cota {paso().cota}
          </text>
        </Show>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada marca de la regla multiplica por 10. Arriba, lo que cuesta un
        algoritmo; abajo, lo que exige el problema.
      </p>
      <CampoDatos
        etiqueta="Valores ordenados, de 8 a 2000"
        inicial="1000"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "16", texto: "16" },
          { nombre: "2000", texto: "2000" },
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

function Consulta() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoConsulta>(
    () => raiz,
    () => trazarConsulta(2),
  );
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const paso = r.paso;
  const Y = [20, 92, 164] as const;
  const xNodo = (nivel: number, k: number) =>
    (W() * (2 * k + 1)) / 2 ** (nivel + 1);
  const enCamino = (nivel: number) =>
    paso()
      .camino.slice(0, nivel)
      .reduce((s, c) => 2 * s + (c === "no" ? 1 : 0), 0);
  const NODOS = [
    { nivel: 0, k: 0, m: 1 },
    { nivel: 1, k: 0, m: 0 },
    { nivel: 1, k: 1, m: 2 },
  ];
  const nivelActual = () => paso().camino.length;
  const recorrida = (nivel: number, k: number) =>
    nivelActual() >= nivel + 1 && Math.floor(enCamino(nivel + 1)) === k;
  const lineas = () =>
    CONSULTA.map((texto, k) => ({
      texto,
      activa:
        paso().fase === "pregunta"
          ? k === 5
          : paso().fase === "hoja" && k === 9,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Consultas pagadas"
          valor={String(paso().q)}
          activa={paso().fase === "pregunta"}
        />
        <Dato
          nombre="Historia"
          valor={paso().camino.join(", ") || "vacía"}
          activa={paso().fase === "hoja"}
        />
      </div>
      <svg
        role="group"
        aria-label={`Árbol de preguntas para un número del 0 al 3. Historia: ${paso().camino.join(", ") || "vacía"}.`}
        viewBox={`0 0 ${W()} 216`}
        class="h-auto w-full text-foreground"
      >
        <For each={NODOS}>
          {(nodo) => (
            <For each={["sí", "no"] as const}>
              {(lado, j) => {
                const hijo = () => 2 * nodo.k + j();
                const encendida = () =>
                  recorrida(nodo.nivel, hijo()) &&
                  enCamino(nodo.nivel) === nodo.k;
                const x1 = () => xNodo(nodo.nivel, nodo.k);
                const x2 = () => xNodo(nodo.nivel + 1, hijo());
                return (
                  <g>
                    <line
                      x1={x1()}
                      x2={x2()}
                      y1={Y[nodo.nivel]! + 14}
                      y2={Y[nodo.nivel + 1]! - 14}
                      stroke-width={encendida() ? 3 : 1.5}
                      class={[
                        "transition-all duration-300",
                        encendida() ? "stroke-gold" : "stroke-border",
                      ]}
                    />
                    <text
                      x={(x1() + x2()) / 2 + (j() === 0 ? -14 : 14)}
                      y={(Y[nodo.nivel]! + Y[nodo.nivel + 1]!) / 2 + 4}
                      text-anchor="middle"
                      class="fill-muted-foreground text-[12px]"
                    >
                      {lado}
                    </text>
                  </g>
                );
              }}
            </For>
          )}
        </For>
        <For each={NODOS}>
          {(nodo) => {
            const activo = () =>
              paso().m === nodo.m && paso().fase === "pregunta";
            return (
              <g>
                <rect
                  x={xNodo(nodo.nivel, nodo.k) - 36}
                  y={Y[nodo.nivel]! - 14}
                  width={72}
                  height={28}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={activo() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xNodo(nodo.nivel, nodo.k)}
                  y={Y[nodo.nivel]! + 5}
                  text-anchor="middle"
                  class="fill-current font-mono text-[13px]"
                >
                  ¿x ≤ {nodo.m}?
                </text>
              </g>
            );
          }}
        </For>
        <For each={[0, 1, 2, 3]}>
          {(h) => (
            <Pulsable
              aria={`Esconder el número ${h}`}
              alTocar={() => r.cargar(trazarConsulta(h))}
            >
              <rect
                x={xNodo(2, h) - 24}
                y={Y[2] - 16}
                width={48}
                height={46}
                rx="10"
                stroke-width="1.5"
                data-foco={
                  paso().x === h && paso().fase === "hoja" ? "" : undefined
                }
                data-elegible=""
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={xNodo(2, h)}
                y={Y[2] + 12}
                text-anchor="middle"
                class="fill-current font-mono text-[16px] font-semibold"
              >
                {h}
              </text>
            </Pulsable>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Toca una hoja para esconder ese número: x = {paso().x}. Con 2 preguntas
        caben 4 resultados, y no más.
      </p>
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

function Hojas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const buscar = (n: number) => trazarHojas(n + 1, 2, peorBinaria(n));
  const r = usarPasos<PasoHojas>(
    () => raiz,
    () => (c === "hojas" ? trazarHojas(5, 2) : buscar(7)),
  );
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const paso = r.paso;
  const altoNivel = () => Math.min(56, 150 / Math.max(paso().minimo, 1));
  const yNivel = (l: number) => 12 + l * altoNivel();
  const yHojas = () => yNivel(paso().minimo);
  const xDe = (l: number, i: number) =>
    (W() * (2 * i + 1)) / (2 * paso().k ** l);
  const aristas = createMemo(() => {
    const p = paso();
    const out: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let l = 0; l < p.q; l += 1)
      for (let i = 0; i < p.k ** l; i += 1)
        for (let j = 0; j < p.k; j += 1)
          out.push({
            x1: xDe(l, i),
            y1: yNivel(l),
            x2: xDe(l + 1, i * p.k + j),
            y2: yNivel(l + 1),
          });
    return out;
  });
  const PUNTO = 10;
  const enviar = (texto: string) => {
    if (c === "buscar") {
      const l = leer(texto, 1, 26);
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(buscar(l.valores[0]!));
    }
    const l = leerNumeros(texto, { min: 2, max: 27, largoMin: 2, largoMax: 2 });
    if (!l.ok) return setError("Escribe R, de 2 a 27, y k, 2 o 3.");
    if (l.valores[1]! > 3) return setError("k debe ser 2 o 3.");
    setError("");
    r.cargar(trazarHojas(l.valores[0]!, l.valores[1]!));
  };
  const lineas = () =>
    CONTAR.map((texto, k) => ({
      texto,
      activa:
        !r.espera() &&
        (paso().q === paso().minimo ? k === 6 : k === 4 || k === 5),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Preguntas" valor={String(paso().q)} />
        <Dato nombre="Hojas" valor={String(paso().hojas)} activa />
        <Dato nombre="Resultados" valor={String(paso().R)} />
        <Show when={c === "buscar"}>
          <Dato
            nombre="Binaria, medida"
            valor={String(paso().medido ?? "")}
            activa={paso().q === paso().minimo}
          />
        </Show>
      </div>
      <svg
        role="img"
        aria-label={`Árbol de ${paso().q} niveles con ${paso().hojas} hojas para ${paso().R} resultados. ${paso().choques} hojas con más de un resultado.`}
        viewBox={`0 0 ${W()} ${yHojas() + 62}`}
        class="h-auto w-full text-foreground"
      >
        <For each={aristas()} keyed={false}>
          {(a) => (
            <line
              x1={a().x1}
              y1={a().y1}
              x2={a().x2}
              y2={a().y2}
              stroke-width="1.2"
              class="stroke-border"
            />
          )}
        </For>
        <For each={paso().reparto} keyed={false}>
          {(c2, i) => {
            const x = () => xDe(paso().q, i);
            const y0 = () => yNivel(paso().q);
            const vistos = () => Math.min(3, c2());
            const choca = () => c2() > 1;
            return (
              <g>
                <circle
                  cx={x()}
                  cy={y0()}
                  r="3"
                  class="fill-muted-foreground"
                />
                <For each={Array.from({ length: vistos() }, (_, k) => k)}>
                  {(k) => (
                    <circle
                      cx={x()}
                      cy={y0() + PUNTO + k * PUNTO}
                      r="4"
                      class={choca() ? "fill-destructive" : "fill-gold"}
                    />
                  )}
                </For>
                <Show when={c2() > 3}>
                  <text
                    x={x()}
                    y={y0() + PUNTO + 3 * PUNTO + 10}
                    text-anchor="middle"
                    class="fill-current font-mono text-[12px]"
                  >
                    ×{c2()}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada punto es un resultado. Una columna con más de uno es una hoja que
        debería dar dos salidas distintas.
      </p>
      <CampoDatos
        etiqueta={
          c === "buscar"
            ? "Posiciones, de 1 a 26"
            : "Resultados R, y respuestas k"
        }
        inicial={c === "buscar" ? "7" : "5, 2"}
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          c === "buscar"
            ? [
                { nombre: "15", texto: "15" },
                { nombre: "26", texto: "26" },
              ]
            : [
                { nombre: "4, 2", texto: "4, 2" },
                { nombre: "9, 3", texto: "9, 3" },
                { nombre: "24, 2", texto: "24, 2" },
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

function Ordenar() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoOrdenar>(
    () => raiz,
    () => trazarOrdenar(10),
  );
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const paso = r.paso;
  const tramo = () => W() / paso().cota;
  const enviar = (texto: string) => {
    const l = leer(texto, 2, 12);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarOrdenar(l.valores[0]!));
  };
  const lineas = () =>
    CONTAR.map((texto, k) => ({
      texto,
      activa: !r.espera() && (paso().q === paso().cota ? k === 6 : k === 4),
    }));
  const nLogN = () => Math.round(paso().n * Math.log2(paso().n));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Comparaciones" valor={String(paso().q)} />
        <Dato nombre="Historias" valor={String(paso().historias)} activa />
        <Dato nombre={`${paso().n}!, órdenes`} valor={String(paso().ordenes)} />
        <Dato nombre="n log₂ n" valor={String(nLogN())} />
      </div>
      <svg
        role="img"
        aria-label={`${paso().q} de ${paso().cota} tramos: ${paso().historias} historias para ${paso().ordenes} órdenes.`}
        viewBox={`0 0 ${W()} 78`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={14} class="fill-muted-foreground text-[12px]">
          Cada tramo duplica las historias
        </text>
        <For
          each={Array.from({ length: paso().cota }, (_, k) => k)}
          keyed={false}
        >
          {(k) => (
            <rect
              x={k() * tramo()}
              y={24}
              width={Math.max(1, tramo() - 2)}
              height={28}
              rx="3"
              class={[
                "transition-colors duration-200",
                k() < paso().q
                  ? k() === paso().q - 1
                    ? "fill-gold"
                    : "fill-foreground/40"
                  : "fill-foreground/10",
              ]}
            />
          )}
        </For>
        <text x={0} y={72} class="fill-muted-foreground font-mono text-[12px]">
          0
        </text>
        <text
          x={W()}
          y={72}
          text-anchor="end"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          {paso().cota} comparaciones
        </text>
      </svg>
      <CampoDatos
        etiqueta="Valores por ordenar, de 2 a 12"
        inicial="10"
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "3", texto: "3" },
          { nombre: "5", texto: "5" },
          { nombre: "12", texto: "12" },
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

function Modelo() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoModelo>(
    () => raiz,
    () => trazarModelo(7),
  );
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const paso = r.paso;
  const filas = () => {
    const m = paso().medida;
    return [
      { nombre: "Cota", valor: m.cota },
      { nombre: "Merge sort", valor: m.merge },
      { nombre: "Heapsort", valor: m.heap },
      { nombre: "Conteo", valor: m.conteoComparaciones },
    ];
  };
  const escala = () => (W() - 40) / Math.max(1, paso().medida.heap);
  const FILA = 46;
  const enviar = (texto: string) => {
    const l = leer(texto, 2, 7);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarModelo(l.valores[0]!));
  };
  const lineas = () =>
    MODELO.map((texto, k) => ({
      texto,
      activa: paso().vistos === 4 && (k === 3 || k === 4),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <svg
        role="img"
        aria-label={`Comparaciones en el peor caso: ${filas()
          .slice(0, paso().vistos)
          .map((f) => `${f.nombre} ${f.valor}`)
          .join(", ")}.`}
        viewBox={`0 0 ${W()} ${FILA * 4 + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For each={filas()} keyed={false}>
          {(f, k) => (
            <Show when={k < paso().vistos}>
              <g>
                <text x={0} y={k * FILA + 14} class="fill-current text-[13px]">
                  {f().nombre}
                </text>
                <rect
                  x={0}
                  y={k * FILA + 20}
                  width={Math.max(2, f().valor * escala())}
                  height={16}
                  rx="4"
                  class={[
                    "transition-all duration-300",
                    k === paso().vistos - 1
                      ? "fill-gold"
                      : "fill-foreground/40",
                  ]}
                />
                <text
                  x={Math.max(2, f().valor * escala()) + 6}
                  y={k * FILA + 33}
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {f().valor}
                </text>
              </g>
            </Show>
          )}
        </For>
        <line
          x1={paso().medida.cota * escala()}
          x2={paso().medida.cota * escala()}
          y1={FILA - 6}
          y2={FILA * 4 + 4}
          stroke-dasharray="3 4"
          class="stroke-muted-foreground"
        />
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Comparaciones en el peor caso, medidas sobre todos los órdenes posibles.
        La línea punteada es la cota.
      </p>
      <CampoDatos
        etiqueta="Valores, de 2 a 7"
        inicial="7"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "4", texto: "4" },
          { nombre: "6", texto: "6" },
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

export default function EscenaHojas(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Hojas capitulo={props.capitulo} />}>
      <Match when={props.capitulo === "brecha"}>
        <Brecha />
      </Match>
      <Match when={props.capitulo === "consulta"}>
        <Consulta />
      </Match>
      <Match when={props.capitulo === "ordenar"}>
        <Ordenar />
      </Match>
      <Match when={props.capitulo === "modelo"}>
        <Modelo />
      </Match>
    </Switch>
  );
}
