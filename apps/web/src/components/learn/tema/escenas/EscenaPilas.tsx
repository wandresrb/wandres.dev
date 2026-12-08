/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  PREDICADOS,
  cifra,
  horas,
  trazarMonotonia,
  trazarPilas,
  trazarPrueba,
  trazarTira,
  type IdPredicado,
  type PasoMonotonia,
  type PasoPrimero,
  type PasoPrueba,
  type Variante,
} from "@lib/study/escenas/busqueda";
import { Lateral, type LineaCodigo } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Invariante, Tira } from "./busqueda-comun";

export type Capitulo = "tira" | "binaria" | "prueba" | "errores" | "monotonia";

const CODIGO_HORAS: { texto: string; activa?: boolean }[] = [
  { texto: "función horas(pilas, k):" },
  { texto: "    total ← 0" },
  { texto: "    para cada p en pilas:", activa: true },
  { texto: "        total ← total + ⌈p / k⌉", activa: true },
  { texto: "    devolver total" },
];

const codigoBusqueda = (
  variante: Variante,
): { texto: string; fases?: readonly PasoPrimero["fase"][] }[] => [
  { texto: "función primero_verdadero(lo, hi, predicado):" },
  { texto: "    # predicado(hi) es verdadero" },
  { texto: "    mientras lo < hi:", fases: ["inicio", "atasco"] },
  {
    texto:
      variante === "suma"
        ? "        mid ← (lo + hi) / 2  # error"
        : "        mid ← lo + (hi − lo) / 2  # entera",
    fases: ["mid", "desborde"],
  },
  { texto: "        si predicado(mid):", fases: ["consulta"] },
  {
    texto:
      variante === "hi-menos-uno"
        ? "            hi ← mid − 1  # error"
        : "            hi ← mid",
    fases: ["hi"],
  },
  { texto: "        si no:" },
  {
    texto:
      variante === "lo-sin-uno"
        ? "            lo ← mid  # error"
        : "            lo ← mid + 1",
    fases: ["lo"],
  },
  { texto: "    devolver lo", fases: ["fin"] },
];

interface Datos {
  pilas: number[];
  limite: number;
}

const ALMACEN = 196;
const PIE = 22;
const CABEZA = 26;

function Almacen(props: { pilas: () => readonly number[]; k: () => number }) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const columna = () => Math.min(104, ancho() / props.pilas().length);
  const x0 = () => (ancho() - columna() * props.pilas().length) / 2;
  const mayor = () => Math.max(...props.pilas());
  const unidad = () => (ALMACEN - PIE - CABEZA) / mayor();
  const base = ALMACEN - PIE;
  const total = () => horas(props.pilas(), props.k());
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={`Pilas de ${props.pilas().map(cifra).join(", ")} cajas. A ${cifra(props.k())} cajas por hora tardan ${cifra(total())} horas.`}
        viewBox={`0 0 ${ancho()} ${ALMACEN}`}
        class="h-auto w-full text-foreground"
      >
        <For each={[...props.pilas().keys()]}>
          {(i) => {
            const p = () => props.pilas()[i]!;
            const horasDe = () => Math.ceil(p() / props.k());
            const lleno = () => props.k() * unidad();
            const ancho1 = () => Math.min(64, columna() - 12);
            const x = () => x0() + i * columna() + (columna() - ancho1()) / 2;
            const tramos = () => [...Array(Math.min(horasDe(), 120)).keys()];
            const hueco = () => (lleno() > 7 ? 1.5 : 0);
            return (
              <g>
                <text
                  x={x() + ancho1() / 2}
                  y={base - p() * unidad() - 8}
                  text-anchor="middle"
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {cifra(horasDe())} h
                </text>
                <For each={tramos()}>
                  {(h) => {
                    const cajas = () =>
                      Math.min(props.k(), p() - h * props.k());
                    const incompleta = () => cajas() < props.k();
                    return (
                      <rect
                        x={x()}
                        y={
                          base -
                          (h + 1) * lleno() +
                          (props.k() - cajas()) * unidad() +
                          hueco()
                        }
                        width={ancho1()}
                        height={Math.max(1, cajas() * unidad() - hueco())}
                        rx={lleno() > 7 ? 3 : 0}
                        stroke-width="1"
                        stroke-dasharray={incompleta() ? "3 2" : undefined}
                        class={`transition-all duration-300 motion-reduce:transition-none ${
                          incompleta()
                            ? "fill-gold/10 stroke-gold"
                            : h % 2 === 0
                              ? "fill-gold/45 stroke-gold"
                              : "fill-gold/25 stroke-gold"
                        }`}
                      />
                    );
                  }}
                </For>
                <text
                  x={x() + ancho1() / 2}
                  y={ALMACEN - 5}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[13px]"
                >
                  {cifra(p())}
                </text>
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}

function Campo(props: {
  inicial: string;
  accion: string;
  error: () => string;
  alEnviar: (t: string) => void;
  ejemplos: { nombre: string; texto: string }[];
}) {
  return (
    <CampoDatos
      etiqueta="Tus pilas y, al final, las horas"
      inicial={props.inicial}
      accion={props.accion}
      error={props.error}
      alEnviar={props.alEnviar}
      ejemplos={props.ejemplos}
    />
  );
}

function usarLector(maximo: number, cargar: (d: Datos) => void) {
  const [error, setError] = createSignal("");
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: maximo,
      largoMin: 2,
      largoMax: 9,
    });
    if (!l.ok) return setError(l.error);
    const pilas = l.valores.slice(0, -1);
    const limite = l.valores.at(-1)!;
    if (limite < pilas.length)
      return setError(
        `Con ${pilas.length} pilas hacen falta al menos ${pilas.length} horas.`,
      );
    setError("");
    cargar({ pilas, limite });
  };
  return { error, enviar };
}

const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const INICIAL = "3, 6, 7, 11; 8";
const PILAS = [3, 6, 7, 11];

function Cuenta(props: {
  paso: () => PasoPrimero;
  pilas: () => readonly number[];
  limite: () => number;
}) {
  const k = () => props.paso().mid;
  const h = () => {
    const v = k();
    return v === undefined || v < 1 ? undefined : horas(props.pilas(), v);
  };
  return (
    <div class="flex flex-wrap items-stretch gap-2">
      <Dato
        nombre="lo"
        valor={cifra(props.paso().lo)}
        activa={props.paso().fase === "lo"}
      />
      <Dato
        nombre="hi"
        valor={cifra(props.paso().hi)}
        activa={props.paso().fase === "hi"}
      />
      <Dato
        nombre="mid"
        valor={k() === undefined ? "–" : cifra(k()!)}
        activa={props.paso().fase === "mid"}
      />
      <Dato
        nombre={`horas(mid), límite ${cifra(props.limite())}`}
        valor={h() === undefined ? "–" : cifra(h()!)}
        activa={props.paso().fase === "consulta"}
      />
      <Dato nombre="Consultas" valor={String(props.paso().consultas.length)} />
    </div>
  );
}

function CapituloTira() {
  let raiz: HTMLDivElement | undefined;
  const [datos, setDatos] = createSignal<Datos>({ pilas: PILAS, limite: 8 });
  const r = usarPasos(
    () => raiz,
    () => trazarTira(PILAS, 8),
  );
  const paso = r.paso;
  const { error, enviar } = usarLector(16, (d) => {
    setDatos(d);
    r.cargar(trazarTira(d.pilas, d.limite));
  });
  const h = () => horas(datos().pilas, paso().mid!);
  const lineas = (): LineaCodigo[] => CODIGO_HORAS;
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="k, cajas por hora" valor={String(paso().mid)} activa />
        <Dato nombre="horas(k)" valor={String(h())} />
        <Dato nombre="Límite" valor={`${datos().limite} horas`} />
        <Dato
          nombre="¿Alcanza?"
          valor={paso().si ? "Sí" : "No"}
          activa={paso().si}
        />
      </div>
      <Almacen pilas={() => datos().pilas} k={() => paso().mid!} />
      <p class="m-0 type-caption text-muted-foreground">
        Cada bloque son las cajas de una hora. El bloque punteado no llena su
        hora: el resto de esa hora se espera.
      </p>
      <Tira paso={paso} conBanderas={false} />
      <Campo
        inicial={INICIAL}
        accion="Probar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Solo 5 horas", texto: "3, 6, 7, 11; 5" },
          { nombre: "Otras pilas", texto: "12, 2, 9; 6" },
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

function Busqueda(props: { paso: () => PasoPrimero; datos: () => Datos }) {
  const k = () => {
    const p = props.paso();
    const v = p.mid ?? p.lo;
    return v >= 1 ? v : 1;
  };
  return (
    <>
      <Cuenta
        paso={props.paso}
        pilas={() => props.datos().pilas}
        limite={() => props.datos().limite}
      />
      <Tira paso={props.paso} />
      <Invariante paso={props.paso} />
      <Almacen pilas={() => props.datos().pilas} k={k} />
    </>
  );
}

function CapituloBinaria() {
  let raiz: HTMLDivElement | undefined;
  const [datos, setDatos] = createSignal<Datos>({ pilas: PILAS, limite: 8 });
  const r = usarPasos(
    () => raiz,
    () => trazarPilas(PILAS, 8),
  );
  const paso = r.paso;
  const { error, enviar } = usarLector(99, (d) => {
    setDatos(d);
    r.cargar(trazarPilas(d.pilas, d.limite));
  });
  const codigo = codigoBusqueda("correcta");
  const lineas = () =>
    codigo.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <Busqueda paso={paso} datos={datos} />
      <Campo
        inicial={INICIAL}
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Pilas grandes", texto: "30, 11, 23, 4, 20; 6" },
          { nombre: "Tan justo como se pueda", texto: "3, 6, 7, 11; 4" },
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

function CapituloPrueba() {
  let raiz: HTMLDivElement | undefined;
  const [datos, setDatos] = createSignal<Datos>({ pilas: PILAS, limite: 8 });
  const r = usarPasos<PasoPrueba>(
    () => raiz,
    () => trazarPrueba(PILAS, 8),
  );
  const paso = r.paso;
  const { error, enviar } = usarLector(99, (d) => {
    setDatos(d);
    r.cargar(trazarPrueba(d.pilas, d.limite));
  });
  const codigo = codigoBusqueda("correcta");
  const lineas = () =>
    codigo.map((l) => ({
      texto: l.texto,
      activa: l.fases?.includes(paso().fase) ?? false,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Parte de la prueba" valor={paso().parte} activa />
        <Dato nombre="lo" valor={cifra(paso().lo)} />
        <Dato nombre="hi" valor={cifra(paso().hi)} />
        <Dato nombre="hi − lo" valor={cifra(paso().hi - paso().lo)} />
      </div>
      <Tira paso={paso} />
      <Invariante paso={paso} />
      <Almacen pilas={() => datos().pilas} k={() => paso().mid ?? paso().hi} />
      <Campo
        inicial={INICIAL}
        accion="Demostrar"
        error={error}
        alEnviar={enviar}
        ejemplos={[{ nombre: "Otras pilas", texto: "30, 11, 23, 4, 20; 6" }]}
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

const ERRORES: { id: Variante; codigo: string; datos: Datos }[] = [
  {
    id: "hi-menos-uno",
    codigo: "hi ← mid − 1",
    datos: { pilas: PILAS, limite: 10 },
  },
  { id: "lo-sin-uno", codigo: "lo ← mid", datos: { pilas: PILAS, limite: 8 } },
  {
    id: "suma",
    codigo: "mid ← (lo + hi) / 2",
    datos: { pilas: [1500000000, 2000000000], limite: 2 },
  },
];

function CapituloErrores() {
  let raiz: HTMLDivElement | undefined;
  const [variante, setVariante] = createSignal<Variante>("hi-menos-uno");
  const [datos, setDatos] = createSignal(ERRORES[0]!.datos);
  const r = usarPasos(
    () => raiz,
    () => trazarPilas(PILAS, 10, "hi-menos-uno"),
  );
  const paso = r.paso;
  const { error, enviar } = usarLector(99, (d) => {
    setDatos(d);
    r.cargar(trazarPilas(d.pilas, d.limite, variante()));
  });
  const elegir = (e: (typeof ERRORES)[number]) => {
    setVariante(e.id);
    setDatos(e.datos);
    r.cargar(trazarPilas(e.datos.pilas, e.datos.limite, e.id));
  };
  const lineas = () =>
    codigoBusqueda(variante()).map((l) => ({
      texto: l.texto,
      activa: l.fases?.includes(paso().fase) ?? false,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div
        role="group"
        aria-label="La línea que cambias"
        class="flex flex-wrap gap-2"
      >
        <For each={ERRORES}>
          {(e) => (
            <button
              type="button"
              aria-pressed={variante() === e.id ? "true" : "false"}
              data-activa={variante() === e.id ? "" : undefined}
              class="escena-estacion min-h-11 flex-1 rounded-2xl px-3 py-2 font-mono text-sm whitespace-nowrap focus-ring"
              onClick={() => elegir(e)}
            >
              {e.codigo}
            </button>
          )}
        </For>
      </div>
      <Busqueda paso={paso} datos={datos} />
      <Show when={variante() !== "suma"}>
        <Campo
          inicial="3, 6, 7, 11; 10"
          accion="Buscar"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "8 horas", texto: "3, 6, 7, 11; 8" },
            { nombre: "10 horas", texto: "3, 6, 7, 11; 10" },
          ]}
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

function CapituloMonotonia() {
  let raiz: HTMLDivElement | undefined;
  const [id, setId] = createSignal<IdPredicado>("par");
  const [datos, setDatos] = createSignal<Datos>({ pilas: PILAS, limite: 8 });
  const limiteDe = (p: IdPredicado, d: Datos) =>
    p === "igual" ? d.limite + 1 : d.limite;
  const trazar = (p: IdPredicado, d: Datos) =>
    trazarMonotonia(d.pilas, limiteDe(p, d), p);
  const r = usarPasos<PasoMonotonia>(
    () => raiz,
    () => trazar("par", datos()),
  );
  const paso = r.paso;
  const { error, enviar } = usarLector(16, (d) => {
    setDatos(d);
    r.cargar(trazar(id(), d));
  });
  const nombre = createMemo(() =>
    PREDICADOS.find((p) => p.id === id())!.nombre(limiteDe(id(), datos())),
  );
  const elegir = (p: IdPredicado) => {
    setId(p);
    r.cargar(trazar(p, datos()));
  };
  const codigo = codigoBusqueda("correcta");
  const lineas = () =>
    codigo.map((l) => ({
      texto: l.texto,
      activa: l.fases?.includes(paso().fase) ?? false,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div
        role="group"
        aria-label="La condición que se busca"
        class="flex flex-wrap gap-2"
      >
        <For each={PREDICADOS}>
          {(p) => (
            <button
              type="button"
              aria-pressed={id() === p.id ? "true" : "false"}
              data-activa={id() === p.id ? "" : undefined}
              class="escena-estacion min-h-11 flex-1 rounded-2xl px-3 py-2 font-mono text-sm whitespace-nowrap focus-ring"
              onClick={() => elegir(p.id)}
            >
              {p.nombre(limiteDe(p.id, datos()))}
            </button>
          )}
        </For>
      </div>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Condición" valor={nombre()} />
        <Dato
          nombre="Cambios en la tira"
          valor={String(paso().cambios)}
          activa={paso().cambios !== 1}
        />
        <Dato
          nombre="Primer sí real"
          valor={
            paso().primeroReal === undefined
              ? "ninguno"
              : String(paso().primeroReal)
          }
        />
        <Dato
          nombre="La búsqueda va en"
          valor={
            paso().fase === "fin"
              ? `devuelve ${paso().lo}`
              : `${paso().lo} a ${paso().hi}`
          }
        />
      </div>
      <Tira paso={paso} revelada={() => paso().tira} />
      <p class="m-0 type-caption text-muted-foreground">
        Aquí se muestra la tira entera para que la compares. La búsqueda solo ve
        las casillas que pregunta.
      </p>
      <Campo
        inicial={INICIAL}
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Otras pilas", texto: "2, 5, 8; 8" },
          { nombre: "Las del almacén", texto: "3, 6, 7, 11; 8" },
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

export default function EscenaPilas(props: { capitulo: Capitulo }) {
  const capitulos = {
    tira: CapituloTira,
    binaria: CapituloBinaria,
    prueba: CapituloPrueba,
    errores: CapituloErrores,
    monotonia: CapituloMonotonia,
  };
  const Capitulo = capitulos[props.capitulo];
  return <Capitulo />;
}
