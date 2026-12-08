/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  colocar,
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  bruta,
  conMiles,
  leerColorear,
  trazarCodificar,
  trazarDos,
  trazarResuelve,
  trazarVerificar,
  type Coloracion,
  type PasoColores,
} from "@lib/study/escenas/reduccion-y-np";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { DibujoGrafo, RADIO } from "./alg-grafo";
import { CLASE_RAIZ, Formula } from "./reduccion-partes";

export type Capitulo = "verificar" | "dos" | "sat" | "resuelve";

type Linea = { texto: string; activa: (p: PasoColores) => boolean };

const en =
  (...fases: readonly PasoColores["fase"][]) =>
  (p: PasoColores) =>
    fases.includes(p.fase);
const nunca = () => false;
const parte = (f: PasoColores["parte"]) => (p: PasoColores) => p.parte === f;

const CODIGOS: Record<Capitulo, Linea[]> = {
  verificar: [
    { texto: "función verificar(G, colores):", activa: en("certificado") },
    { texto: "    para cada frontera (u, v):", activa: en("compara") },
    {
      texto: "        si colores[u] = colores[v]:",
      activa: en("compara", "choque"),
    },
    { texto: "            devolver no", activa: en("choque") },
    { texto: "    devolver sí", activa: en("valido") },
  ],
  dos: [
    { texto: "función dos_colores(G):", activa: nunca },
    { texto: "    pintar un vértice de c0", activa: en("empieza") },
    { texto: "    cola ← ese vértice", activa: en("empieza") },
    { texto: "    mientras la cola no esté vacía:", activa: en("pinta") },
    { texto: "        v ← sacar de la cola", activa: en("pinta") },
    { texto: "        para cada vecino w de v:", activa: en("pinta") },
    { texto: "            si w no tiene color:", activa: en("pinta") },
    { texto: "                pintar w del otro color", activa: en("pinta") },
    { texto: "                meter w en la cola", activa: en("pinta") },
    { texto: "            si w tiene el color de v:", activa: nunca },
    {
      texto: "                devolver no",
      activa: (p) => p.fase === "fin" && !p.valido,
    },
    {
      texto: "    devolver sí",
      activa: (p) => p.fase === "fin" && Boolean(p.valido),
    },
  ],
  sat: [
    { texto: "para cada vértice v:", activa: parte("al-menos") },
    {
      texto: "    x(v, 0) o … o x(v, k − 1)  # al menos uno",
      activa: parte("al-menos"),
    },
    {
      texto: "para cada vértice v y colores c < d:",
      activa: parte("como-mucho"),
    },
    {
      texto: "    no x(v, c) o no x(v, d)  # como mucho uno",
      activa: parte("como-mucho"),
    },
    { texto: "para cada arista (u, v) y color c:", activa: parte("arista") },
    {
      texto: "    no x(u, c) o no x(v, c)  # no el mismo",
      activa: parte("arista"),
    },
  ],
  resuelve: [
    { texto: "función resolver(fórmula):", activa: nunca },
    { texto: "    deducir lo que queda obligado", activa: en("deduce") },
    {
      texto: "    si una cláusula se rompe: devolver no",
      activa: en("conflicto"),
    },
    {
      texto: "    si todas tienen valor: devolver sí",
      activa: (p) => p.fase === "respuesta" && Boolean(p.sat),
    },
    { texto: "    v ← una variable sin valor", activa: en("decide") },
    { texto: "    probar v cierta", activa: en("decide") },
    { texto: "    probar v falsa", activa: en("vuelve") },
    {
      texto: "    devolver no",
      activa: (p) => p.fase === "respuesta" && !p.sat,
    },
  ],
};

const SEIS = "0-1, 0-2, 1-2, 1-3, 2-3, 2-4, 3-4, 3-5, 4-5";
const PAR = "0-1, 1-2, 2-3, 3-4, 4-5, 5-0, 0-3";
const TRIANGULO = "0-1, 1-2, 0-2, k=2";

const INICIAL: Record<Capitulo, string> = {
  verificar: SEIS,
  dos: PAR,
  sat: TRIANGULO,
  resuelve: TRIANGULO,
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  verificar: [
    { nombre: "Ciclo de 5", texto: "0-1, 1-2, 2-3, 3-4, 4-0" },
    { nombre: "Sin coloración", texto: "0-1, 0-2, 0-3, 1-2, 1-3, 2-3" },
  ],
  dos: [
    { nombre: "Ciclo de 5", texto: "0-1, 1-2, 2-3, 3-4, 4-0" },
    { nombre: "Árbol", texto: "0-1, 0-2, 1-3, 1-4, 2-5" },
  ],
  sat: [
    { nombre: "Triángulo, k = 3", texto: "0-1, 1-2, 0-2, k=3" },
    { nombre: "Ciclo de 4, k = 2", texto: "0-1, 1-2, 2-3, 3-0, k=2" },
  ],
  resuelve: [
    { nombre: "Triángulo, k = 3", texto: "0-1, 1-2, 0-2, k=3" },
    { nombre: "Ciclo de 5, k = 2", texto: "0-1, 1-2, 2-3, 3-4, 4-0, k=2" },
    { nombre: "Ciclo de 5, k = 3", texto: "0-1, 1-2, 2-3, 3-4, 4-0, k=3" },
  ],
};

const TINTAS = ["fill-chart-1/50", "fill-chart-2/50", "fill-chart-3/50"];
const HALO = RADIO + 9;
const COLORES = 3;

const leerG = (texto: string) =>
  leerAristas(texto, { pesos: "no", maxVertices: 8, maxAristas: 12 });

const certificado = (g: Grafo): Coloracion =>
  bruta(g, COLORES).coloracion ??
  Object.fromEntries(g.vertices.map((v) => [v, 0]));

function trazar(c: Capitulo, texto: string): PasoColores[] {
  if (c === "verificar" || c === "dos") {
    const l = leerG(texto);
    if (!l.ok) throw new Error(l.error);
    return c === "dos"
      ? trazarDos(l.grafo)
      : trazarVerificar(l.grafo, certificado(l.grafo));
  }
  const l = leerColorear(texto);
  if (!l.ok) throw new Error(l.error);
  return c === "sat"
    ? trazarCodificar(l.grafo, l.k)
    : trazarResuelve(l.grafo, l.k);
}

export default function EscenaColores(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoColores>(
    () => raiz,
    () => trazar(c, INICIAL[c]),
  );
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const grafo = () => paso().grafo;
  const conFormula = () => c === "sat" || c === "resuelve";

  const enviar = (texto: string) => {
    if (conFormula()) {
      const l = leerColorear(texto);
      if (!l.ok) return setError(l.error);
    } else {
      const l = leerG(texto);
      if (!l.ok) return setError(l.error);
    }
    setError("");
    r.cargar(trazar(c, texto));
  };

  const repintar = (v: string) => {
    const colores = paso().colores;
    r.cargar(
      trazarVerificar(grafo(), {
        ...colores,
        [v]: ((colores[v] ?? 0) + 1) % COLORES,
      }),
    );
  };

  const lineas = () =>
    CODIGOS[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.activa(paso()),
    }));

  const estadoArista = (a: Arista) => {
    const p = paso();
    if (oculto()) return {};
    const es = (x: Arista | undefined) =>
      x && ((x.a === a.a && x.b === a.b) || (x.a === a.b && x.b === a.a));
    if (es(p.choque)) return { tono: "alerta" as const, resaltada: true };
    if (es(p.arista)) return { tono: "foco" as const, resaltada: true };
    return {};
  };
  const color = (v: string) => paso().colores[v];

  const fondo = (caja: Caja) => {
    const lugares = createMemo(() => colocar(grafo(), caja));
    return (
      <For keyed={false} each={grafo().vertices}>
        {(v) => (
          <Show when={color(v()) !== undefined}>
            <circle
              cx={lugares()[v()]?.x}
              cy={lugares()[v()]?.y}
              r={HALO}
              class={`transition-colors duration-200 ${TINTAS[color(v())!]}`}
            />
          </Show>
        )}
      </For>
    );
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Show when={c === "verificar"}>
          <Dato
            nombre="Fronteras"
            valor={oculto() ? "?" : String(grafo().aristas.length)}
          />
          <Dato
            nombre="Comparaciones"
            valor={String(paso().comparaciones)}
            activa={paso().fase === "compara"}
          />
          <Dato
            nombre="Certificado"
            valor={
              paso().valido === undefined
                ? "Sin decidir"
                : paso().valido
                  ? "Aceptado"
                  : "Rechazado"
            }
            activa={paso().valido === true}
          />
        </Show>
        <Show when={c === "dos"}>
          <Dato nombre="Vértice" valor={paso().vertice ?? "·"} activa />
          <Dato
            nombre="Opciones del vecino"
            valor={oculto() ? "?" : String(paso().opciones ?? 1)}
          />
          <Dato nombre="Pasos" valor={String(paso().comparaciones)} />
        </Show>
        <Show when={c === "sat"}>
          <Dato
            nombre="Variables, n × k"
            valor={String(paso().formula?.variables)}
          />
          <Dato
            nombre="Cláusulas escritas"
            valor={conMiles(paso().visibles ?? 0)}
            activa={paso().fase === "familia"}
          />
          <Dato nombre="Colores, k" valor={String(paso().k)} />
        </Show>
        <Show when={c === "resuelve"}>
          <Dato
            nombre="Elecciones"
            valor={String(paso().decisiones ?? 0)}
            activa={paso().fase === "decide"}
          />
          <Dato
            nombre="Con valor"
            valor={`${paso().valores?.filter((v) => v !== undefined).length ?? 0} de ${paso().formula?.variables}`}
            activa={paso().fase === "deduce"}
          />
          <Dato
            nombre="Respuesta"
            valor={paso().sat === undefined ? "·" : paso().sat ? "Sí" : "No"}
          />
        </Show>
      </div>

      <DibujoGrafo
        grafo={grafo}
        descripcion={() =>
          `Grafo de ${grafo().vertices.length} vértices. ${grafo()
            .vertices.map((v) =>
              color(v) === undefined
                ? `${v} sin color`
                : `${v} color ${color(v)}`,
            )
            .join(", ")}.`
        }
        alto={(w) => (conFormula() ? 210 : w < 480 ? 280 : 320)}
        fondo={fondo}
        vertice={(v) => ({
          tono: !oculto() && paso().vertice === v ? "foco" : "normal",
          nota: color(v) === undefined ? undefined : `c${color(v)}`,
          detalle: color(v) === undefined ? "sin color" : `color ${color(v)}`,
        })}
        arista={estadoArista}
        {...(c === "verificar" ? { alElegirVertice: repintar } : {})}
      />

      <Show when={c === "verificar"}>
        <p class="m-0 type-caption text-muted-foreground">
          Toca una región para cambiarle el color: es tu certificado, y el
          recorrido empieza de nuevo.
        </p>
      </Show>
      <Show when={conFormula() && paso().formula}>
        <Formula paso={paso} />
      </Show>

      <CampoDatos
        etiqueta={
          conFormula()
            ? "Tu grafo y k, como 0-1, 1-2, k=2"
            : "Tu mapa: región-región"
        }
        inicial={INICIAL[c]}
        accion="Usar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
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
