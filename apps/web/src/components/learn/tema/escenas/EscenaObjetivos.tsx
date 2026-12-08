/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  FLECHAS_CON,
  GRAFO_DEP,
  OPCIONES_PAQUETE,
  TODAS_DEP,
  codigoTaller,
  filaTaller,
  flechasDe,
  guion,
  probar,
  proyecto,
  taller,
  type Capitulo,
  type Contenido,
  type Etapa,
  type FilaRecibe,
  type PasoObjetivos,
} from "@lib/study/escenas/meson-objetivos";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import LienzoGrafo from "./LienzoGrafo";
import { Relato, Retos, usarAngosto, usarGuion } from "./meson-comun";

const COLUMNAS = ["rutas", "bandera", "enlace", "hilos"] as const;
const RESULTADO: Readonly<Record<Etapa, string>> = {
  compilar: "falla al compilar",
  enlazar: "falla al enlazar",
  listo: "compila y enlaza",
};
const RETOS = [
  { id: "compilar", texto: "Haz que app falle al compilar." },
  { id: "enlazar", texto: "Haz que app falle al enlazar." },
  { id: "listo", texto: "Llena el paquete hasta que app compile y enlace." },
] as const;
const PARTIDA: Contenido = {
  ruta: true,
  bandera: false,
  enlace: false,
  hilos: false,
};

const grafoDe = (p: PasoObjetivos["proyecto"]) => {
  if (p === "dependencia") return { archivos: GRAFO_DEP, todas: TODAS_DEP };
  const g = proyecto(p);
  return { archivos: g.archivos, todas: flechasDe(g) };
};

function Cuenta(props: { compilar: number; enlazar: number }) {
  const fila = (nombre: string, n: number) => (
    <div
      role="img"
      aria-label={`${n} ${nombre}`}
      class="flex items-center gap-2"
    >
      <span class="w-28 shrink-0 type-caption text-muted-foreground">
        {nombre}: {n}
      </span>
      <div class="flex flex-1 flex-wrap gap-1">
        <For each={Array.from({ length: n })}>
          {() => (
            <span data-ocupada="" class="turno-celda h-6 w-6 rounded-md" />
          )}
        </For>
      </div>
    </div>
  );
  return (
    <div class="flex flex-col gap-1">
      {fila("compilaciones", props.compilar)}
      {fila("enlaces", props.enlazar)}
    </div>
  );
}

function Recibe(props: { filas: readonly FilaRecibe[] }) {
  return (
    <ul class="m-0 flex list-none flex-col gap-2 p-0">
      <For each={props.filas}>
        {(f) => (
          <li class="objetivos-fila flex flex-col gap-2 rounded-xl p-3">
            <p class="m-0 flex flex-wrap items-baseline justify-between gap-2">
              <span class="font-mono type-label">{f.consumidor}</span>
              <span
                class="objetivos-resultado type-caption"
                data-roto={f.resultado === "listo" ? undefined : ""}
              >
                {RESULTADO[f.resultado]}
              </span>
            </p>
            <dl class="m-0 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <For each={COLUMNAS}>
                {(c, k) => (
                  <div>
                    <dt class="type-caption text-muted-foreground">{c}</dt>
                    <dd
                      class="m-0 font-mono text-sm"
                      data-paquete={
                        f.celdas[k()] && f.celdas[k()] !== f.consumidor
                          ? ""
                          : undefined
                      }
                    >
                      {f.celdas[k()] ?? "—"}
                    </dd>
                  </div>
                )}
              </For>
            </dl>
          </li>
        )}
      </For>
    </ul>
  );
}

const conjunto = (a: Iterable<string>) => [...a].sort().join(" ");

export default function EscenaObjetivos(props: {
  capitulo: Capitulo | "libre";
}) {
  const libre = props.capitulo === "libre";
  const GUION = guion(props.capitulo === "libre" ? "declarar" : props.capitulo);
  const pasos = () => GUION;
  const [aviso, setAviso] = createSignal("");
  const [marcados, setMarcados] = createSignal<ReadonlySet<string>>(new Set());

  const [contenido, setContenido] = createSignal(PARTIDA);
  const [mensaje, setMensaje] = createSignal(
    "Elige qué lleva motor_dep y compila.",
  );
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const {
    i,
    paso,
    espera,
    resolver,
    reiniciar: alInicio,
  } = usarGuion({
    ancla: () => raiz,
    pasos,
    libre,
    alMoverse: () => {
      setMarcados(new Set<string>());
      setAviso("");
    },
  });

  const elegir = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const alternar = (id: string) => {
    const nuevo = new Set(marcados());
    if (nuevo.has(id)) nuevo.delete(id);
    else nuevo.add(id);
    setMarcados(nuevo);
    setAviso("");
  };
  const comprobar = () => {
    const p = espera();
    if (!p?.marcar) return;
    if (conjunto(marcados()) === conjunto(p.marcar)) resolver();
    else setAviso(p.pista);
  };

  const compilar = () => {
    const r = probar(taller(contenido()), true);
    setMensaje(r.mensaje);
    setLogrados(new Set([...logrados(), r.fase]));
  };
  const reiniciar = () => {
    setAviso("");
    if (!libre) {
      alInicio();
      return;
    }
    setContenido(PARTIDA);
    setMensaje("Elige qué lleva motor_dep y compila.");
  };

  const clave = () => (libre ? "dependencia" : paso().proyecto);
  const dePie = () => clave() !== "repetido";
  const flechas = () => {
    if (!libre) return paso().flechas;
    return contenido().hilos ? TODAS_DEP : FLECHAS_CON;
  };
  const ocultos = () => {
    if (!libre) return paso().ocultos;
    return contenido().hilos ? [] : ["threads"];
  };
  const elegibles = () => {
    if (!espera()?.marcar || libre) return [];
    return proyecto(paso().proyecto as "estatica").reglas.map((r) => r.salida);
  };
  const filas = () => (libre ? [filaTaller(contenido())] : paso().filas);
  const lineas = () => {
    if (libre) return codigoTaller(contenido()).map((texto) => ({ texto }));
    return paso().codigo.map((texto, k) => ({
      texto,
      activa: paso().lineas.includes(k),
    }));
  };
  const opciones = () => (libre ? undefined : espera()?.opciones);

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={clave()} keyed>
        {(k) => {
          const { archivos, todas } = grafoDe(k);
          return (
            <LienzoGrafo
              archivos={archivos}
              todas={todas}
              flechas={flechas}
              estados={() => (libre ? {} : paso().estados)}
              ocultos={ocultos}
              angosto={angosto}
              dePie={dePie()}
              etiqueta={() =>
                libre
                  ? "Quién recibe qué"
                  : `Grafo, paso ${i() + 1} de ${GUION.length}`
              }
              elegibles={elegibles}
              elegidos={marcados}
              alElegir={alternar}
            />
          );
        }}
      </Show>

      <Show when={!libre && paso().cuenta} keyed>
        {(c) => <Cuenta compilar={c.compilar} enlazar={c.enlazar} />}
      </Show>

      <Show when={filas()} keyed>
        {(f) => <Recibe filas={f} />}
      </Show>

      <Show when={!libre && paso().salida} keyed>
        {(s) => (
          <div class="flex flex-col gap-1">
            <p class="m-0 type-caption text-muted-foreground">
              Salida del modelo, ilustrativa
            </p>
            <pre class="objetivos-fila m-0 rounded-xl p-3 font-mono text-xs whitespace-pre-wrap">
              {s.join("\n")}
            </pre>
          </div>
        )}
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <fieldset class="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
            <legend class="mb-1 p-0 type-label">Qué lleva motor_dep</legend>
            <For each={OPCIONES_PAQUETE}>
              {(o) => (
                <label class="flex min-h-11 items-center gap-3 font-mono text-sm break-all">
                  <input
                    type="checkbox"
                    class="h-5 w-5 shrink-0 focus-ring"
                    checked={contenido()[o.id]}
                    onChange={(e) =>
                      setContenido({
                        ...contenido(),
                        [o.id]: e.currentTarget.checked,
                      })
                    }
                  />
                  {o.texto}
                </label>
              )}
            </For>
          </fieldset>
          <button
            type="button"
            class={`${PRINCIPAL} self-start`}
            onClick={compilar}
          >
            meson compile -C build
          </button>
          <Retos retos={RETOS} logrados={logrados} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          texto={() => (libre ? mensaje() : paso().texto)}
          aviso={aviso}
          opciones={opciones}
          alElegir={elegir}
          alReiniciar={reiniciar}
        >
          <Show when={!libre && espera()?.marcar}>
            <button
              type="button"
              class={`${BOTON} self-start`}
              onClick={comprobar}
            >
              Comprobar
            </button>
          </Show>
        </Relato>
      </Lateral>
    </div>
  );
}
