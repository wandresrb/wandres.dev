/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  cifra,
  reparto,
  trazarBisect,
  trazarCamion,
  trazarRaiz,
  type PasoPrimero,
} from "@lib/study/escenas/busqueda";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Invariante, Tira } from "./busqueda-comun";

export type Problema = "camion" | "raiz" | "bisect";

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const lineasBusqueda = (
  paso: () => PasoPrimero,
  espera: () => unknown,
  predicado: string,
  devolver: string,
) => {
  const codigo: { texto: string; fases?: readonly PasoPrimero["fase"][] }[] = [
    { texto: "función primero_verdadero(lo, hi):" },
    { texto: "    mientras lo < hi:", fases: ["inicio"] },
    { texto: "        mid ← lo + (hi − lo) / 2", fases: ["mid"] },
    { texto: `        si ${predicado}:`, fases: ["consulta"] },
    { texto: "            hi ← mid", fases: ["hi"] },
    { texto: "        si no:" },
    { texto: "            lo ← mid + 1", fases: ["lo"] },
    { texto: `    devolver ${devolver}`, fases: ["fin"] },
  ];
  return () =>
    codigo.map((l) => ({
      texto: l.texto,
      activa: !espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
};

const FILA = 34;

function Dias(props: {
  pesos: () => readonly number[];
  capacidad: () => number;
  limite: () => number;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const dias = () => reparto(props.pesos(), props.capacidad());
  const x0 = 58;
  const unidad = () => (ancho() - x0 - 4) / props.capacidad();
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={`Con capacidad ${props.capacidad()} hacen falta ${dias().length} días.`}
        viewBox={`0 0 ${ancho()} ${dias().length * FILA + 4}`}
        class="h-auto w-full text-foreground"
      >
        <For each={dias()}>
          {(dia, d) => {
            let x = 0;
            const piezas = dia.map((peso) => {
              const inicio = x;
              x += peso;
              return { peso, inicio };
            });
            return (
              <g>
                <text
                  x={0}
                  y={d() * FILA + 18}
                  dominant-baseline="central"
                  class={[
                    "text-[13px]",
                    d() >= props.limite()
                      ? "fill-destructive font-semibold"
                      : "fill-muted-foreground",
                  ]}
                >
                  Día {d() + 1}
                </text>
                <rect
                  x={x0}
                  y={d() * FILA + 4}
                  width={props.capacidad() * unidad()}
                  height={FILA - 6}
                  rx="6"
                  stroke-width="1.5"
                  class="escena-cubeta"
                />
                <For each={piezas}>
                  {(p) => (
                    <g>
                      <rect
                        x={x0 + p.inicio * unidad() + 1.5}
                        y={d() * FILA + 7}
                        width={Math.max(2, p.peso * unidad() - 3)}
                        height={FILA - 12}
                        rx="4"
                        stroke-width="1"
                        class="fill-gold/35 stroke-gold"
                      />
                      <Show when={p.peso * unidad() >= 16}>
                        <text
                          x={x0 + (p.inicio + p.peso / 2) * unidad()}
                          y={d() * FILA + 18}
                          text-anchor="middle"
                          dominant-baseline="central"
                          class="fill-current font-mono text-[13px] font-semibold"
                        >
                          {p.peso}
                        </text>
                      </Show>
                    </g>
                  )}
                </For>
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}

function Camion() {
  let raiz: HTMLDivElement | undefined;
  const [pesos, setPesos] = createSignal([3, 2, 2, 4, 1, 4]);
  const [limite, setLimite] = createSignal(3);
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarCamion(pesos(), limite()),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 40,
      largoMin: 2,
      largoMax: 11,
    });
    if (!l.ok) return setError(l.error);
    const p = l.valores.slice(0, -1);
    const d = l.valores.at(-1)!;
    setError("");
    setPesos(p);
    setLimite(d);
    r.cargar(trazarCamion(p, d));
  };
  const capacidad = () => paso().mid ?? paso().lo;
  const lineas = lineasBusqueda(paso, r.espera, "cabe_en_dias(mid)", "lo");
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="lo"
          valor={String(paso().lo)}
          activa={paso().fase === "lo"}
        />
        <Dato
          nombre="hi"
          valor={String(paso().hi)}
          activa={paso().fase === "hi"}
        />
        <Dato
          nombre="Capacidad probada"
          valor={String(capacidad())}
          activa={paso().fase === "mid"}
        />
        <Dato
          nombre={`Días, límite ${limite()}`}
          valor={String(reparto(pesos(), capacidad()).length)}
          activa={paso().fase === "consulta"}
        />
      </div>
      <Dias pesos={pesos} capacidad={capacidad} limite={limite} />
      <Tira paso={paso} />
      <Invariante paso={paso} />
      <CampoDatos
        etiqueta="Tus pesos y, al final, los días"
        inicial="3, 2, 2, 4, 1, 4; 3"
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "2 días", texto: "3, 2, 2, 4, 1, 4; 2" },
          { nombre: "Paquetes grandes", texto: "9, 1, 8, 2, 7, 3; 3" },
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

const CUADRO = 180;

function Cuadros(props: { x: () => number; limite: () => number }) {
  const lado = () => Math.sqrt(props.limite());
  const mayor = () => Math.max(lado(), props.x(), 1);
  const unidad = () => CUADRO / mayor();
  return (
    <svg
      role="img"
      aria-label={`Un cuadrado de lado ${cifra(props.x())} y área ${cifra(props.x() ** 2)} contra el límite ${cifra(props.limite())}.`}
      viewBox={`0 0 ${CUADRO + 4} ${CUADRO + 4}`}
      class="mx-auto h-auto w-full max-w-48 text-foreground"
    >
      <rect
        x={2}
        y={CUADRO + 2 - props.x() * unidad()}
        width={props.x() * unidad()}
        height={props.x() * unidad()}
        class="fill-gold/30 stroke-gold transition-all duration-500 motion-reduce:transition-none"
        stroke-width="1.5"
      />
      <rect
        x={2}
        y={CUADRO + 2 - lado() * unidad()}
        width={lado() * unidad()}
        height={lado() * unidad()}
        fill="none"
        stroke-dasharray="5 4"
        stroke-width="2"
        class="stroke-foreground transition-all duration-500 motion-reduce:transition-none"
      />
    </svg>
  );
}

function Raiz() {
  let raiz: HTMLDivElement | undefined;
  const [limite, setLimite] = createSignal(1000);
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarRaiz(1000),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 1000000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    setLimite(l.valores[0]!);
    r.cargar(trazarRaiz(l.valores[0]!));
  };
  const x = () => paso().mid ?? paso().lo;
  const lineas = lineasBusqueda(paso, r.espera, "mid × mid > limite", "lo − 1");
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="lo"
          valor={cifra(paso().lo)}
          activa={paso().fase === "lo"}
        />
        <Dato
          nombre="hi"
          valor={cifra(paso().hi)}
          activa={paso().fase === "hi"}
        />
        <Dato
          nombre="x probado"
          valor={cifra(x())}
          activa={paso().fase === "mid"}
        />
        <Dato
          nombre="x²"
          valor={cifra(x() ** 2)}
          activa={paso().fase === "consulta"}
        />
        <Dato nombre="Consultas" valor={String(paso().consultas.length)} />
      </div>
      <Tira paso={paso} />
      <Invariante paso={paso} />
      <Cuadros x={x} limite={limite} />
      <p class="m-0 text-center type-caption text-muted-foreground">
        Línea punteada: el límite de {cifra(limite())}. Cuadrado dorado: x².
      </p>
      <CampoDatos
        etiqueta="Tu límite"
        inicial="1000"
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "81", texto: "81" },
          { nombre: "Un millón", texto: "1000000" },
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

function Bisect() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarBisect(1000, 618),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 1000000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok) return setError(l.error);
    const [commits, roto] = l.valores as [number, number];
    if (roto > commits)
      return setError(
        `Solo hay ${cifra(commits)} commits: el roto debe ser uno de ellos.`,
      );
    setError("");
    r.cargar(trazarBisect(commits, roto));
  };
  const lineas = lineasBusqueda(paso, r.espera, "falla(mid)", "lo");
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="lo"
          valor={cifra(paso().lo)}
          activa={paso().fase === "lo"}
        />
        <Dato
          nombre="hi"
          valor={cifra(paso().hi)}
          activa={paso().fase === "hi"}
        />
        <Dato
          nombre="Commit probado"
          valor={paso().mid === undefined ? "–" : cifra(paso().mid!)}
          activa={paso().fase === "mid"}
        />
        <Dato nombre="Pruebas" valor={String(paso().consultas.length)} />
      </div>
      <Tira paso={paso} />
      <Invariante paso={paso} />
      <ol
        aria-label="Commits probados"
        class="m-0 grid list-none grid-cols-1 gap-1 p-0 font-mono text-sm sm:grid-cols-2"
      >
        <For each={paso().consultas}>
          {([k, si]) => (
            <li class="escena-estacion flex justify-between gap-3 rounded-xl px-3 py-1.5">
              <span>commit {cifra(k)}</span>
              <span
                class={
                  si
                    ? "font-semibold text-destructive"
                    : "text-muted-foreground"
                }
              >
                {si ? "falla" : "pasa"}
              </span>
            </li>
          )}
        </For>
      </ol>
      <CampoDatos
        etiqueta="Commits y el que rompió algo"
        inicial="1000, 618"
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "El primero", texto: "1000, 1" },
          { nombre: "Un millón", texto: "1000000, 123456" },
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

export default function EscenaPatron(props: { problema: Problema }) {
  const problemas = { camion: Camion, raiz: Raiz, bisect: Bisect };
  const Problema = problemas[props.problema];
  return <Problema />;
}
