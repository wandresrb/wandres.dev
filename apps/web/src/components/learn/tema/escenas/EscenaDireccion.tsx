/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  leerAristas,
  type Arista,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  conMiles,
  mayorIndependiente,
  pasoEspejoLibre,
  trazarEspejo,
  trazarFamilia,
  trazarFlecha,
  type PasoEspejo,
  type PasoFamilia,
  type PasoFlecha,
} from "@lib/study/escenas/reduccion-y-np";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { DibujoGrafo } from "./alg-grafo";
import { CLASE_RAIZ, EscenarioFamilia, RielFlecha } from "./reduccion-partes";

export type Capitulo = "espejo" | "tuyo" | "flecha" | "familia";

type Paso = PasoEspejo | PasoFlecha | PasoFamilia;

const CICLO = "0-1, 1-2, 2-3, 3-4, 4-0";

const leer = (texto: string) =>
  leerAristas(texto, { pesos: "no", maxVertices: 8, maxAristas: 12 });

const inicial = (): Grafo => {
  const l = leer(CICLO);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

const CODIGOS: Record<
  Capitulo,
  { texto: string; fases?: readonly string[] }[]
> = {
  espejo: [
    { texto: "función es_cubierta(G, grupo):" },
    { texto: "    para cada arista (u, v):", fases: ["arista"] },
    { texto: "        si u no está y v no está:", fases: ["arista", "rota"] },
    { texto: "            devolver no", fases: ["rota"] },
    { texto: "    devolver sí", fases: ["bien"] },
  ],
  tuyo: [
    { texto: "función es_independiente(G, grupo):" },
    { texto: "    para cada arista (u, v):", fases: ["libre"] },
    { texto: "        si u está y v está:", fases: ["libre"] },
    { texto: "            devolver no" },
    { texto: "    devolver sí" },
  ],
  flecha: [
    { texto: "función hay_cubierta(G, k):", fases: ["tienes"] },
    { texto: "    G2 ← copia de G", fases: ["transforma"] },
    { texto: "    k2 ← V − k", fases: ["transforma"] },
    { texto: "    grupo ← independiente(G2, k2)", fases: ["resuelve"] },
    { texto: "    si no hay grupo: devolver no", fases: ["traduce"] },
    { texto: "    devolver los de fuera de grupo", fases: ["traduce"] },
  ],
  familia: [
    { texto: "función rápido(A):  # si A → B", fases: ["cae", "cook"] },
    { texto: "    x ← transformar(A)  # polinómico", fases: ["cae", "cook"] },
    { texto: "    r ← rápido(B)", fases: ["cae", "cook"] },
    { texto: "    devolver r" },
  ],
};

const primero = (c: Capitulo): Paso[] => {
  const g = inicial();
  if (c === "espejo") return trazarEspejo(g, ["0", "2", "3"]);
  if (c === "tuyo") return [pasoEspejoLibre(g, ["0", "2", "3"])];
  if (c === "flecha") return trazarFlecha(g, 3);
  return trazarFamilia("viajante");
};

export default function EscenaDireccion(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let marco: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<Paso>(
    () => raiz,
    () => primero(c),
  );
  const ancho = usarAncho(() => marco);
  const paso = r.paso;
  const espejo = createMemo(() => {
    const p = paso();
    return p.tipo === "espejo" ? p : undefined;
  });
  const flecha = createMemo(() => {
    const p = paso();
    return p.tipo === "flecha" ? p : undefined;
  });
  const familia = createMemo(() => {
    const p = paso();
    return p.tipo === "familia" ? p : undefined;
  });
  const oculto = () => Boolean(r.espera());
  const grafo = () => espejo()?.grafo ?? flecha()?.grafo ?? inicial();
  const dentro = () => {
    if (oculto()) return flecha() ? [] : (espejo()?.dentro ?? []);
    return espejo()?.dentro ?? flecha()?.dentro ?? [];
  };

  const alternar = (v: string) => {
    const e = espejo();
    if (!e) return;
    const nuevo = e.dentro.includes(v)
      ? e.dentro.filter((x) => x !== v)
      : [...e.dentro, v];
    r.cargar([pasoEspejoLibre(e.grafo, nuevo)]);
  };

  const enviar = (texto: string) => {
    if (c === "flecha") {
      const n = Number(texto.trim());
      const v = grafo().vertices.length;
      if (!Number.isInteger(n) || n < 1 || n >= v)
        return setError(`Escribe un tamaño k entre 1 y ${v - 1}.`);
      setError("");
      return r.cargar(trazarFlecha(grafo(), n));
    }
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    const fuera = mayorIndependiente(l.grafo);
    const cubierta = l.grafo.vertices.filter((v) => !fuera.includes(v));
    r.cargar(
      c === "espejo"
        ? trazarEspejo(l.grafo, cubierta)
        : [pasoEspejoLibre(l.grafo, [])],
    );
  };

  const fase = () => (paso() as { fase: string }).fase;
  const lineas = () =>
    CODIGOS[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(fase()) ?? false),
    }));

  const estadoArista = (a: Arista) => {
    const e = espejo();
    if (!e || oculto()) return {};
    if (e.rotas.includes(a)) return { tono: "alerta" as const };
    if (e.arista && e.arista.a === a.a && e.arista.b === a.b)
      return { tono: "foco" as const, resaltada: true };
    return {};
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={espejo()}>
        {(e) => (
          <div class="flex flex-wrap items-stretch gap-2">
            <Dato nombre="Dentro, k" valor={String(e().dentro.length)} />
            <Dato
              nombre="Fuera, V − k"
              valor={String(e().grafo.vertices.length - e().dentro.length)}
            />
            <Dato
              nombre="¿Cubierta?"
              valor={oculto() ? "?" : e().cubierta ? "Sí" : "No"}
              activa={!oculto() && e().cubierta}
            />
            <Dato
              nombre="¿Independiente?"
              valor={oculto() ? "?" : e().independiente ? "Sí" : "No"}
              activa={!oculto() && e().independiente}
            />
          </div>
        )}
      </Show>
      <Show when={flecha()}>
        {(f) => (
          <div class="flex flex-wrap items-stretch gap-2">
            <Dato
              nombre="Transformar"
              valor={conMiles(f().libro.transformar)}
              activa={f().fase === "transforma"}
            />
            <Dato
              nombre="Resolver"
              valor={conMiles(f().libro.resolver)}
              activa={f().fase === "resuelve"}
            />
            <Dato
              nombre="Traducir"
              valor={conMiles(f().libro.traducir)}
              activa={f().fase === "traduce"}
            />
            <Dato
              nombre="Respuesta"
              valor={
                f().respuesta === "si"
                  ? "Sí"
                  : f().respuesta === "no"
                    ? "No"
                    : "·"
              }
            />
          </div>
        )}
      </Show>
      <Show when={familia()}>
        {(f) => (
          <div class="flex flex-wrap items-stretch gap-2">
            <Dato
              nombre="Problemas que cayeron"
              valor={oculto() ? "?" : String(f().caidos.length)}
              activa={f().fase !== "mapa"}
            />
            <Dato
              nombre="¿P = NP?"
              valor={f().pIgualNp ? "Aquí, sí" : "No se sabe"}
              activa={f().pIgualNp}
            />
          </div>
        )}
      </Show>

      <div ref={marco} class="flex w-full min-w-0 flex-col gap-3">
        <Show when={flecha()}>
          {(f) => <RielFlecha paso={f} oculto={oculto} ancho={ancho} />}
        </Show>
        <Show
          when={familia()}
          fallback={
            <DibujoGrafo
              grafo={grafo}
              descripcion={() =>
                `Grafo de ${grafo().vertices.length} vértices. Marcados: ${dentro().join(", ") || "ninguno"}.`
              }
              alto={(w) => (w < 480 ? 260 : 300)}
              vertice={(v) => {
                const si = dentro().includes(v);
                return {
                  tono: si ? "espera" : "normal",
                  nota: espejo() ? (si ? "C" : "I") : undefined,
                  detalle: si ? "dentro del grupo" : "fuera del grupo",
                };
              }}
              arista={estadoArista}
              {...(c === "tuyo" ? { alElegirVertice: alternar } : {})}
            />
          }
        >
          {(f) => (
            <EscenarioFamilia
              paso={f}
              ancho={ancho}
              alElegir={(id) => r.cargar(trazarFamilia(id))}
            />
          )}
        </Show>
      </div>

      <Show when={espejo()}>
        <p class="m-0 type-caption text-muted-foreground">
          C: en la cubierta. I: en el independiente.
          {c === "tuyo" ? " Toca un vértice para cambiarlo de grupo." : ""}
        </p>
      </Show>
      <Show when={familia()}>
        <p class="m-0 type-caption text-muted-foreground">
          Toca un problema para suponer que es ese el que tiene un algoritmo
          rápido. El dibujo separa P de los difíciles porque es lo que casi
          todos creen, sin que esté demostrado.
        </p>
      </Show>

      <Show when={c !== "familia"}>
        <CampoDatos
          etiqueta={c === "flecha" ? "Tamaño k de la cubierta" : "Tu grafo"}
          inicial={c === "flecha" ? "3" : CICLO}
          accion={c === "flecha" ? "Reducir" : "Usar"}
          error={error}
          alEnviar={enviar}
          ejemplos={
            c === "flecha"
              ? [
                  { nombre: "k = 2", texto: "2" },
                  { nombre: "k = 4", texto: "4" },
                ]
              : [
                  { nombre: "Estrella", texto: "0-1, 0-2, 0-3, 0-4" },
                  {
                    nombre: "Ocho vértices",
                    texto: "0-1, 1-2, 2-3, 3-4, 4-5, 5-6, 6-7, 7-0, 0-4, 2-6",
                  },
                ]
          }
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
