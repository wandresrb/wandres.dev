/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  TALLER,
  dec,
  escribir,
  leerPrograma,
  num,
  poligonoDe,
  resolver,
  rotulo,
  ventanaDe,
  type Nodo,
  type Programa,
} from "@lib/study/escenas/programacion-lineal";
import {
  VARIABLES_DUAL,
  combinar,
  conLimites,
  dualDe,
  esquinasDual,
  esquinasPrimal,
  leerCombinacion,
  leerSombra,
  textoDual,
  textoPrimal,
  trazarDual,
  trazarHueco,
  trazarPesos,
  trazarSombra,
  trazarSuma,
  valorCon,
  type Combinacion,
  type PasoDual,
} from "@lib/study/escenas/programacion-lineal-dual";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import {
  Control,
  Plano,
  RAIZ,
  conNombres,
  type MarcaPlano,
  type VistaPlano,
} from "./region-partes";

export type Capitulo = "suma" | "pesos" | "dual" | "hueco" | "sombra";

const TEXTO_TALLER = "5x + 4y; 6x + 4y ≤ 24; x + 2y ≤ 6";
const NOMBRES = ["mesas", "sillas"] as const;
const ETIQUETA = "Qué maximizar; dos restricciones";
const OTROS = [
  { nombre: "Sobra un recurso", texto: "3x + 2y; x + y ≤ 4; x + 3y ≤ 6" },
  { nombre: "Otro programa", texto: "4x + 3y; 2x + y ≤ 10; x + 3y ≤ 15" },
  { nombre: "Sin techo", texto: "x + y; x − y ≤ 2; x ≤ 5" },
];

const conSigno = (v: number) => (v < 0 ? `−${dec(-v)}` : dec(v));

function Pizarra(props: {
  p: Programa;
  c: () => Combinacion;
  visibles: () => number;
}) {
  const filas = () =>
    props.p.restricciones.map((r, i) => {
      const f = props.c().filas[i]!;
      const con = props.visibles() > i;
      return {
        nombre: rotulo(r),
        peso: con ? `${conSigno(f.peso)} ×` : "",
        a: con ? f.a : r.a,
        b: con ? f.b : r.b,
        signo: con && f.volteada ? "≥" : "≤",
        c: con ? f.c : r.c,
        cambiada: con,
      };
    });
  const celda =
    "escena-estacion rounded-lg px-1.5 py-1 text-right font-mono text-sm tabular-nums";
  return (
    <div
      role="table"
      aria-label="Suma de las restricciones"
      class="grid min-w-0 flex-1 grid-cols-[auto_1fr_1fr_auto_1fr] items-center gap-1 self-start"
    >
      <For keyed={false} each={filas()}>
        {(f) => (
          <div role="row" class="contents">
            <span role="cell" class="pr-1 type-caption text-muted-foreground">
              <span class="block">{f().nombre}</span>
              <span class="block font-mono text-foreground">{f().peso}</span>
            </span>
            <span role="cell" class={celda}>
              {conSigno(f().a)}x
            </span>
            <span role="cell" class={celda}>
              {conSigno(f().b)}y
            </span>
            <span
              role="cell"
              data-volteada={f().signo === "≥" ? "" : undefined}
              class="px-1 text-center font-mono data-volteada:text-destructive"
            >
              {f().signo}
            </span>
            <span role="cell" class={celda}>
              {conSigno(f().c)}
            </span>
          </div>
        )}
      </For>
      <Show when={props.visibles() > props.p.restricciones.length}>
        <div role="row" class="contents">
          <span role="cell" class="pr-1 type-caption font-semibold">
            suma
          </span>
          <span role="cell" class={celda}>
            {conSigno(props.c().x)}x
          </span>
          <span role="cell" class={celda}>
            {conSigno(props.c().y)}y
          </span>
          <span role="cell" class="px-1 text-center font-mono">
            ≤
          </span>
          <span role="cell" class={celda}>
            {conSigno(props.c().cota)}
          </span>
        </div>
        <div role="row" class="contents">
          <span role="cell" class="pr-1 type-caption text-muted-foreground">
            ganancia
          </span>
          <span role="cell" class={`${celda} bg-transparent`}>
            {props.p.objetivo[0]}x {props.c().cubre[0] ? "✓" : "✕"}
          </span>
          <span role="cell" class={`${celda} bg-transparent`}>
            {props.p.objetivo[1]}y {props.c().cubre[1] ? "✓" : "✕"}
          </span>
          <span role="cell" />
          <span role="cell" />
        </div>
      </Show>
    </div>
  );
}

function vistaPesos(
  p: Programa,
  c: () => Combinacion,
  conSuma: () => boolean,
): VistaPlano {
  const ventana = ventanaDe(p.restricciones);
  const r = resolver(p);
  const optimo = r.estado === "optimo" ? num(r.valor) : 0;
  const fija = c();
  return {
    ventana,
    nombres: NOMBRES,
    poligono: poligonoDe(p.restricciones, ventana),
    objetivo: {
      o: p.objetivo,
      z: optimo,
      texto: `gana ${dec(optimo)}`,
    },
    ...(r.estado === "optimo"
      ? {
          marcas: [
            { x: num(r.punto.x), y: num(r.punto.y), tipo: "foco" as const },
          ],
        }
      : {}),
    rectas:
      conSuma() && (fija.x !== 0 || fija.y !== 0)
        ? [
            {
              r: { a: fija.x, b: fija.y, c: fija.cota },
              estado: "cota" as const,
              texto: `cota ${dec(fija.cota)}`,
            },
          ]
        : [],
  };
}

const CODIGO_SUMA = [
  "función cota(u, v):",
  "    si u < 0 o v < 0: devolver nada",
  "    si 6u + v < 5: devolver nada",
  "    si 4u + 2v < 4: devolver nada",
  "    devolver 24u + 6v",
];

function CapSuma() {
  let raiz: HTMLDivElement | undefined;
  const PESOS = [0.75, 0.5];
  const r = usarPasos(
    () => raiz,
    () => trazarSuma(TALLER, PESOS),
  );
  const paso = r.paso;
  const c = () => combinar(TALLER, PESOS);
  const oculta = () => Boolean(r.espera());
  const vista = () => vistaPesos(TALLER, c, () => paso().visibles >= 3);
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Peso de las tablas, u"
          valor="0,75"
          activa={paso().fase === "uno"}
        />
        <Dato
          nombre="Peso de las horas, v"
          valor="0,5"
          activa={paso().fase === "dos"}
        />
        <Dato
          nombre="Cota"
          valor={paso().fase === "cota" && !oculta() ? dec(c().cota) : "?"}
          activa={paso().fase === "cota" && !oculta()}
        />
      </div>
      <div class="flex flex-wrap gap-4">
        <div class="flex min-w-[280px] flex-1">
          <Pizarra p={TALLER} c={c} visibles={() => paso().visibles} />
        </div>
        <div class="min-w-[280px] flex-1">
          <Plano
            vista={vista}
            altoMax={320}
            titulo={() =>
              "La región del taller. La recta de la suma pasa por la mejor esquina."
            }
          />
        </div>
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO_SUMA.map((texto, k) => ({
            texto,
            activa:
              !oculta() &&
              ((paso().fase === "suma" && (k === 2 || k === 3)) ||
                (paso().fase === "cota" && k === 4)),
          }))
        }
      >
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

function CapPesos() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarPesos(TALLER),
  );
  const paso = r.paso;
  const [u, setU] = createSignal(paso().pesos[0]!);
  const [v, setV] = createSignal(paso().pesos[1]!);
  const [libre, setLibre] = createSignal(false);
  createEffect(
    () => paso(),
    (p) => {
      setU(p.pesos[0]!);
      setV(p.pesos[1]!);
      setLibre(false);
    },
  );
  const pesos = () => [u(), v()];
  const c = createMemo(() => combinar(TALLER, pesos()));
  const relato = () =>
    libre() ? { texto: leerCombinacion(TALLER, pesos()) } : paso();
  const vista = () => vistaPesos(TALLER, c, () => true);
  const veredicto = () => {
    const h = c();
    if (h.cota === 21 && h.valida) return "Exacta";
    if (h.valida) return "Cierta";
    return h.rota ? "Falsa" : "No vale";
  };
  const fallo = () => {
    const h = c();
    if (!h.signos) return 1;
    if (!h.cubre[0]) return 2;
    if (!h.cubre[1]) return 3;
    return 4;
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="24u + 6v"
          valor={conSigno(c().cota)}
          activa={c().valida}
        />
        <Dato nombre="La cota es" valor={veredicto()} />
      </div>
      <div class="flex flex-wrap gap-4">
        <div class="flex min-w-[280px] flex-1 flex-col gap-3">
          <Pizarra p={TALLER} c={c} visibles={() => 3} />
          <Control
            nombre="u, tablas"
            min={-1}
            max={2}
            paso={0.25}
            valor={u}
            texto={() => conSigno(u())}
            alCambiar={(x) => {
              setU(x);
              setLibre(true);
            }}
          />
          <Control
            nombre="v, horas"
            min={-1}
            max={2}
            paso={0.25}
            valor={v}
            texto={() => conSigno(v())}
            alCambiar={(x) => {
              setV(x);
              setLibre(true);
            }}
          />
        </div>
        <div class="min-w-[280px] flex-1">
          <Plano
            vista={vista}
            altoMax={320}
            titulo={() =>
              `La región del taller y la recta de la suma, con cota ${conSigno(c().cota)}.`
            }
          />
        </div>
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO_SUMA.map((texto, k) => ({ texto, activa: k === fallo() }))
        }
      >
        <Relato
          paso={relato}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

function usarDosRestricciones(alCargar: (p: Programa) => void) {
  const [programa, setPrograma] = createSignal<Programa>(TALLER);
  const [error, setError] = createSignal("");
  const enviar = (texto: string) => {
    const l = leerPrograma(texto);
    if (!l.ok) return setError(l.error);
    if (l.programa.restricciones.length !== 2)
      return setError(
        "Aquí van justo dos restricciones: así el dual tiene dos variables y se puede dibujar.",
      );
    setError("");
    const p = {
      ...l.programa,
      restricciones: conNombres(l.programa.restricciones),
    };
    setPrograma(p);
    alCargar(p);
  };
  return { programa, error, enviar };
}

function Hoja(props: {
  titulo: string;
  texto: () => {
    objetivo: string;
    restricciones: readonly string[];
    signos: string;
  };
  resalta: () => "objetivo" | "restricciones" | "ninguna";
}) {
  const linea =
    "m-0 rounded-md px-2 py-0.5 font-mono text-sm data-foco:bg-gold/20 data-foco:ring-1 data-foco:ring-gold";
  return (
    <div class="escena-estacion flex min-w-[220px] flex-1 flex-col gap-1 rounded-2xl p-3">
      <span class="type-caption text-muted-foreground">{props.titulo}</span>
      <p
        class={linea}
        data-foco={props.resalta() === "objetivo" ? "" : undefined}
      >
        {props.texto().objetivo}
      </p>
      <For each={props.texto().restricciones}>
        {(l) => (
          <p
            class={linea}
            data-foco={props.resalta() === "restricciones" ? "" : undefined}
          >
            {l}
          </p>
        )}
      </For>
      <p class={`${linea} text-muted-foreground`}>{props.texto().signos}</p>
    </div>
  );
}

const vistaPrimal = (
  p: Programa,
  marcas: readonly MarcaPlano[],
): VistaPlano => {
  const ventana = ventanaDe(p.restricciones);
  return {
    ventana,
    poligono: poligonoDe(p.restricciones, ventana),
    rectas: p.restricciones.map((r) => ({ r, estado: "tenue" as const })),
    marcas,
  };
};

const vistaDual = (p: Programa, marcas: readonly MarcaPlano[]): VistaPlano => {
  const d = dualDe(p);
  const ventana = ventanaDe(d.restricciones);
  return {
    ventana,
    variables: VARIABLES_DUAL,
    poligono: poligonoDe(d.restricciones, ventana),
    marcas,
  };
};

function CapDual() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoDual>(
    () => raiz,
    () => trazarDual(TALLER),
  );
  const paso = r.paso;
  const d = usarDosRestricciones((p) => r.cargar(trazarDual(p)));
  const prog = d.programa;
  const conPlano = () =>
    paso().fase === "region" ||
    paso().fase === "minimo" ||
    paso().fase === "sin-dual";
  const resaltaPrimal = () =>
    paso().fase === "variables" || paso().fase === "restricciones"
      ? ("restricciones" as const)
      : paso().fase === "objetivo"
        ? ("objetivo" as const)
        : ("ninguna" as const);
  const resaltaDual = () =>
    paso().fase === "restricciones"
      ? ("restricciones" as const)
      : paso().fase === "objetivo"
        ? ("objetivo" as const)
        : ("ninguna" as const);
  const marcasDual = () =>
    esquinasDual(prog()).map((n): MarcaPlano => {
      const minimo =
        paso().dual && n.etiqueta === etiquetaDe(paso().dual!.punto);
      return {
        x: num(n.x),
        y: num(n.y),
        tipo: minimo ? "foco" : "base",
        etiqueta: n.etiqueta,
        detalle: r.espera() ? undefined : `cota ${escribir(n.valor)}`,
      };
    });
  const marcasPrimal = () =>
    esquinasPrimal(prog()).map((n): MarcaPlano => ({
      x: num(n.x),
      y: num(n.y),
      tipo: "base",
      etiqueta: n.etiqueta,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap gap-2">
        <Hoja
          titulo="Primal: el mejor plan"
          texto={() => textoPrimal(prog())}
          resalta={resaltaPrimal}
        />
        <Hoja
          titulo="Dual: la mejor cota"
          texto={() => textoDual(prog())}
          resalta={resaltaDual}
        />
      </div>
      <div class="flex flex-wrap gap-4">
        <div class="min-w-[280px] flex-1">
          <Plano
            vista={() => vistaPrimal(prog(), marcasPrimal())}
            altoMax={300}
            titulo={() => "La región del primal, en x e y."}
          />
        </div>
        <Show when={conPlano()}>
          <div class="min-w-[280px] flex-1">
            <Plano
              vista={() => vistaDual(prog(), marcasDual())}
              altoMax={300}
              titulo={() =>
                "La región del dual, en u y v, abierta hacia arriba."
              }
            />
          </div>
        </Show>
      </div>
      <CampoDatos
        etiqueta={ETIQUETA}
        inicial={TEXTO_TALLER}
        accion="Construir el dual"
        error={d.error}
        alEnviar={d.enviar}
        ejemplos={OTROS}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => {
          const f = paso().fase;
          return [
            { texto: "función dual(c, A, b):", activa: f === "primal" },
            {
              texto: "    variables ← una por restricción",
              activa: f === "variables",
            },
            {
              texto: "    para cada variable del primal:",
              activa: f === "restricciones",
            },
            {
              texto: "        añadir su columna con ≥ c[j]",
              activa: f === "restricciones",
            },
            { texto: "    minimizar b · variables", activa: f === "objetivo" },
          ];
        }}
      >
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

const etiquetaDe = (p: {
  x: readonly [number, number];
  y: readonly [number, number];
}) => `(${escribir(p.x)}, ${escribir(p.y)})`;

function Recta(props: {
  primal: () => readonly Nodo[];
  dual: () => readonly Nodo[];
  pk: () => number | undefined;
  dk: () => number | undefined;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const ALTO = 112;
  const Y = 56;
  const valores = () =>
    [...props.primal(), ...props.dual()].map((n) => num(n.valor));
  const min = () => Math.min(0, ...valores());
  const max = () => Math.max(1, ...valores());
  const X = (v: number) =>
    26 + ((v - min()) / (max() - min())) * (ancho() - 52);
  const vp = () => {
    const k = props.pk();
    return k === undefined ? undefined : num(props.primal()[k]!.valor);
  };
  const vd = () => {
    const k = props.dk();
    return k === undefined ? undefined : num(props.dual()[k]!.valor);
  };
  return (
    <div ref={caja} class="min-w-0 w-full">
      <svg
        role="img"
        aria-label={`Recta de valores. Plan: ${vp() === undefined ? "ninguno" : dec(vp()!)}. Cota: ${vd() === undefined ? "ninguna" : dec(vd()!)}.`}
        viewBox={`0 0 ${ancho()} ${ALTO}`}
        class="block h-auto w-full text-foreground"
      >
        <line
          x1={X(min())}
          x2={X(max())}
          y1={Y}
          y2={Y}
          stroke-width="2"
          class="stroke-foreground/50"
        />
        <Show when={vp() !== undefined && vd() !== undefined}>
          <rect
            x={X(vp()!)}
            y={Y - 5}
            width={Math.max(0, X(vd()!) - X(vp()!))}
            height={10}
            rx="5"
            class="fill-gold transition-all duration-300"
          />
        </Show>
        <For keyed={false} each={props.primal()}>
          {(n, k) => (
            <circle
              cx={X(num(n().valor))}
              cy={Y + 16}
              r={k === props.pk() ? 7 : 4.5}
              class={
                k === props.pk() ? "fill-foreground" : "fill-muted-foreground"
              }
            />
          )}
        </For>
        <For keyed={false} each={props.dual()}>
          {(n, k) => {
            const lado = () => (k === props.dk() ? 13 : 9);
            return (
              <rect
                x={X(num(n().valor)) - lado() / 2}
                y={Y - 16 - lado() / 2}
                width={lado()}
                height={lado()}
                class={
                  k === props.dk() ? "fill-foreground" : "fill-muted-foreground"
                }
              />
            );
          }}
        </For>
        <Show when={vp() !== undefined}>
          <text
            x={X(vp()!)}
            y={ALTO - 8}
            text-anchor={X(vp()!) > ancho() - 60 ? "end" : "middle"}
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            plan {dec(vp()!)}
          </text>
        </Show>
        <Show when={vd() !== undefined}>
          <text
            x={X(vd()!)}
            y={18}
            text-anchor={X(vd()!) > ancho() - 60 ? "end" : "middle"}
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            cota {dec(vd()!)}
          </text>
        </Show>
      </svg>
    </div>
  );
}

function CapHueco() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarHueco(TALLER),
  );
  const paso = r.paso;
  const d = usarDosRestricciones((p) => r.cargar(trazarHueco(p)));
  const prog = d.programa;
  const [elegidoP, setElegidoP] = createSignal<number>();
  const [elegidoD, setElegidoD] = createSignal<number>();
  createEffect(
    () => paso(),
    () => {
      setElegidoP(undefined);
      setElegidoD(undefined);
    },
  );
  const pk = () => elegidoP() ?? paso().pk;
  const dk = () => elegidoD() ?? paso().dk;
  const primal = () => paso().primal;
  const dual = () => paso().dual;
  const libre = () => elegidoP() !== undefined || elegidoD() !== undefined;
  const hueco = () => {
    const a = pk();
    const b = dk();
    if (a === undefined || b === undefined) return undefined;
    return num(dual()[b]!.valor) - num(primal()[a]!.valor);
  };
  const relato = () => {
    if (!libre()) return paso();
    const h = hueco();
    if (h === undefined)
      return { texto: "Toca también una esquina del otro lado." };
    return {
      texto:
        h === 0
          ? "Un plan y una cota con el mismo valor: los dos son óptimos, y cualquiera puede comprobarlo."
          : `Queda un hueco de ${dec(h)}: el plan podría no ser el mejor, o la cota podría bajar.`,
    };
  };
  const marcas = (
    nodos: readonly Nodo[],
    elegida: () => number | undefined,
    elegir: (k: number) => void,
    nombre: string,
  ) =>
    nodos.map((n, k): MarcaPlano => ({
      x: num(n.x),
      y: num(n.y),
      tipo: k === elegida() ? "foco" : "base",
      etiqueta: n.etiqueta,
      alTocar: () => elegir(k),
      aria: `${nombre} ${n.etiqueta}, valor ${escribir(n.valor)}`,
    }));
  const oculto = () => Boolean(r.espera());
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="El plan gana"
          valor={pk() === undefined ? "—" : escribir(primal()[pk()!]!.valor)}
        />
        <Dato
          nombre="Los pesos acotan"
          valor={dk() === undefined ? "—" : escribir(dual()[dk()!]!.valor)}
        />
        <Dato
          nombre="Hueco"
          valor={hueco() === undefined ? "—" : dec(hueco()!)}
          activa={hueco() === 0}
        />
      </div>
      <Show when={paso().fase !== "sin-optimo"}>
        <Recta primal={primal} dual={dual} pk={pk} dk={dk} />
        <div class="flex flex-wrap gap-4">
          <div class="min-w-[280px] flex-1">
            <Plano
              vista={() =>
                vistaPrimal(
                  prog(),
                  oculto() ? [] : marcas(primal(), pk, setElegidoP, "Plan"),
                )
              }
              altoMax={280}
              titulo={() => "Las esquinas del primal."}
            />
          </div>
          <div class="min-w-[280px] flex-1">
            <Plano
              vista={() =>
                vistaDual(
                  prog(),
                  oculto() ? [] : marcas(dual(), dk, setElegidoD, "Pesos"),
                )
              }
              altoMax={280}
              titulo={() => "Las esquinas del dual."}
            />
          </div>
        </div>
      </Show>
      <CampoDatos
        etiqueta={ETIQUETA}
        inicial={TEXTO_TALLER}
        accion="Comparar"
        error={d.error}
        alEnviar={d.enviar}
        ejemplos={OTROS}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => {
          const f = paso().fase;
          return [
            { texto: "función certifica(plan, pesos):", activa: false },
            {
              texto: "    si plan no cumple: devolver no",
              activa: f === "par",
            },
            {
              texto: "    si pesos no cumplen: devolver no",
              activa: f === "par",
            },
            {
              texto: "    devolver valor(plan) = cota(pesos)",
              activa: f === "cierre",
            },
          ];
        }}
      >
        <Relato
          paso={relato}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

function CapSombra() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarSombra(TALLER),
  );
  const paso = r.paso;
  const [tablas, setTablas] = createSignal(paso().limites[0]!);
  const [horas, setHoras] = createSignal(paso().limites[1]!);
  const [libre, setLibre] = createSignal(false);
  createEffect(
    () => paso(),
    (p) => {
      setTablas(p.limites[0]!);
      setHoras(p.limites[1]!);
      setLibre(false);
    },
  );
  const oculto = () => Boolean(r.espera());
  const limites = () => [tablas(), horas()];
  const prog = () => conLimites(TALLER, limites());
  const base = TALLER.restricciones.map((c) => c.c);
  const valor = () => valorCon(TALLER, limites()) ?? 0;
  const ventana = { x: 7, y: 9 };
  const original = poligonoDe(TALLER.restricciones, ventana);
  const unaMas = (i: number) => {
    const l = limites();
    const siguiente = l.map((c, k) => (k === i ? c + 1 : c));
    return (valorCon(TALLER, siguiente) ?? 0) - valor();
  };
  const optimo = () => {
    const s = resolver(prog());
    return s.estado === "optimo" ? s.punto : undefined;
  };
  const vista = (): VistaPlano => {
    const o = optimo();
    return {
      ventana,
      nombres: NOMBRES,
      poligono: poligonoDe(prog().restricciones, ventana),
      fantasma: original,
      rectas: prog().restricciones.map((rec, i) => ({
        r: { ...rec, nombre: `${rec.c} ${TALLER.restricciones[i]!.nombre}` },
        estado: "normal",
      })),
      ...(o
        ? {
            marcas: [
              {
                x: num(o.x),
                y: num(o.y),
                tipo: "foco",
                etiqueta: oculto() ? undefined : `gana ${dec(valor())}`,
              } as MarcaPlano,
            ],
          }
        : {}),
    };
  };
  const relato = () =>
    libre() ? { texto: leerSombra(TALLER, limites()) } : paso();
  const mover = (f: () => void) => {
    f();
    setLibre(true);
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Gana"
          valor={oculto() ? "?" : dec(valor())}
          activa={!oculto() && valor() !== (valorCon(TALLER, base) ?? 0)}
        />
        <Dato
          nombre="Con una tabla más"
          valor={oculto() ? "?" : `+${dec(unaMas(0))}`}
        />
        <Dato
          nombre="Con una hora más"
          valor={oculto() ? "?" : `+${dec(unaMas(1))}`}
        />
      </div>
      <Plano
        vista={vista}
        titulo={() =>
          `La región con ${tablas()} tablas y ${horas()} horas. El mejor plan gana ${dec(valor())}.`
        }
      />
      <div class="flex flex-wrap gap-x-6 gap-y-1">
        <Control
          nombre="Tablas"
          min={16}
          max={32}
          paso={1}
          valor={tablas}
          texto={() => String(tablas())}
          alCambiar={(v) => mover(() => setTablas(v))}
        />
        <Control
          nombre="Horas"
          min={2}
          max={14}
          paso={1}
          valor={horas}
          texto={() => String(horas())}
          alCambiar={(v) => mover(() => setHoras(v))}
        />
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() => [
          { texto: "función precio(límites, i):", activa: false },
          { texto: "    a ← máximo(límites)", activa: false },
          { texto: "    límites[i] ← límites[i] + 1", activa: !oculto() },
          { texto: "    b ← máximo(límites)", activa: !oculto() },
          { texto: "    devolver b − a", activa: !oculto() },
        ]}
      >
        <Relato
          paso={relato}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const CAPITULOS = {
  suma: CapSuma,
  pesos: CapPesos,
  dual: CapDual,
  hueco: CapHueco,
  sombra: CapSombra,
};

export default function EscenaPesos(props: { capitulo: Capitulo }) {
  const Cap = CAPITULOS[props.capitulo];
  return <Cap />;
}
