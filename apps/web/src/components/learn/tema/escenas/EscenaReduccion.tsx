/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  conMiles,
  leerPesos,
  leerSuma,
  trazarResponde,
  trazarSuma,
  trazarTransforma,
  type FasePesos,
  type FaseSuma,
  type PasoPesos,
  type PasoSuma,
} from "@lib/study/escenas/reduccion-y-np";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { CLASE_RAIZ, EscenarioPesos, EscenarioSuma } from "./reduccion-partes";

export type Capitulo = "suma" | "transforma" | "responde";

type Paso = PasoSuma | PasoPesos;

const SUMA: { texto: string; fases?: readonly FaseSuma[] }[] = [
  { texto: "función hay_par(lista, S):" },
  { texto: "    ordenar(lista)  # transformar", fases: ["ordena"] },
  { texto: "    i ← 0", fases: ["ordena"] },
  { texto: "    j ← n − 1", fases: ["ordena"] },
  { texto: "    mientras i < j:", fases: ["punteros"] },
  { texto: "        si lista[i] + lista[j] = S:", fases: ["punteros"] },
  { texto: "            devolver sí", fases: ["resultado", "masa"] },
  { texto: "        si la suma < S: i ← i + 1", fases: ["punteros"] },
  { texto: "        si no: j ← j − 1", fases: ["punteros"] },
  { texto: "    devolver no" },
];

const PARES: typeof SUMA = [
  { texto: "función hay_par(lista, S):" },
  { texto: "    para i desde 0 hasta n − 1:", fases: ["pares", "salto"] },
  {
    texto: "        para j desde i + 1 hasta n − 1:",
    fases: ["pares", "salto"],
  },
  {
    texto: "            si lista[i] + lista[j] = S:",
    fases: ["pares", "salto"],
  },
  { texto: "                devolver sí", fases: ["salto"] },
  { texto: "    devolver no" },
];

const TRANSFORMA: { texto: string; fases?: readonly FasePesos[] }[] = [
  {
    texto: "función transformar(G):",
    fases: ["original", "ingenuo", "cuenta"],
  },
  {
    texto: "    para cada arista (u, v) de peso p:",
    fases: ["transforma", "iguales"],
  },
  { texto: "        añadir p − 1 vértices nuevos", fases: ["transforma"] },
  { texto: "        unir u con v por p aristas", fases: ["transforma"] },
  { texto: "    devolver el grafo nuevo", fases: ["listo"] },
];

const RESPONDE: typeof TRANSFORMA = [
  { texto: "función distancias(G, origen):" },
  { texto: "    G2 ← transformar(G)" },
  { texto: "    d ← bfs(G2, origen)  # por capas", fases: ["capa"] },
  { texto: "    camino ← padres de bfs", fases: ["camino"] },
  { texto: "    quitar de camino los vértices nuevos", fases: ["camino"] },
  { texto: "    devolver d de los vértices de G", fases: ["compara"] },
];

const SUMA_INICIAL = "8, 3, 12, 5, 9, 1, 14";
const PESOS_INICIAL = "0->1 3, 0->2 1, 2->1 1";

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  suma: [
    { nombre: "Sin par", texto: "2, 4, 6, 8, 10, 7" },
    {
      nombre: "Diez números",
      texto: "41, 7, 66, 23, 90, 12, 58, 35, 80, 3, 93",
    },
  ],
  transforma: [
    {
      nombre: "Cuatro vértices",
      texto: "0->1 3, 0->2 1, 2->1 1, 1->3 2, 2->3 5",
    },
    { nombre: "Ida y vuelta", texto: "0->1 4, 1->0 2, 1->2 1" },
  ],
  responde: [
    {
      nombre: "Cuatro vértices",
      texto: "0->1 3, 0->2 1, 2->1 1, 1->3 2, 2->3 5",
    },
    { nombre: "Todo a peso 1", texto: "0->1 1, 1->2 1, 0->2 1" },
  ],
};

const primero = (c: Capitulo): Paso[] => {
  if (c === "suma") return trazarSuma([8, 3, 12, 5, 9, 1], 14);
  const l = leerPesos(PESOS_INICIAL);
  if (!l.ok) throw new Error(l.error);
  return c === "transforma"
    ? trazarTransforma(l.grafo)
    : trazarResponde(l.grafo);
};

export default function EscenaReduccion(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let marco: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [conError, setConError] = createSignal(false);
  const r = usarPasos<Paso>(
    () => raiz,
    () => primero(c),
  );
  const ancho = usarAncho(() => marco);
  const paso = r.paso;
  const suma = createMemo(() => {
    const p = paso();
    return p.tipo === "suma" ? p : undefined;
  });
  const pesos = createMemo(() => {
    const p = paso();
    return p.tipo === "pesos" ? p : undefined;
  });
  const oculto = () => Boolean(r.espera());

  const enviar = (texto: string) => {
    if (c === "suma") {
      const l = leerSuma(texto);
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazarSuma(l.lista, l.s));
    }
    const l = leerPesos(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(
      c === "transforma"
        ? trazarTransforma(l.grafo)
        : trazarResponde(l.grafo, conError()),
    );
  };
  const alternarError = (activo: boolean) => {
    setConError(activo);
    const g = pesos()?.original;
    if (g) r.cargar(trazarResponde(g, activo));
  };

  const lineas = () => {
    const s = suma();
    if (s) {
      const bloque = ["entrada", "pares", "salto"].includes(s.fase)
        ? PARES
        : SUMA;
      return bloque.map((l) => ({
        texto: l.texto,
        activa: !r.espera() && (l.fases?.includes(s.fase) ?? false),
      }));
    }
    const p = pesos()!;
    return (c === "transforma" ? TRANSFORMA : RESPONDE).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(p.fase) ?? false),
    }));
  };
  const total = () => {
    const { libro } = paso();
    return libro.transformar + libro.resolver + libro.traducir;
  };
  const dato = (v: number) => (oculto() ? "?" : conMiles(v));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Show when={suma()}>
          {(s) => (
            <>
              <Dato nombre="Busca la suma" valor={String(s().s)} />
              <Dato
                nombre="Pares probados"
                valor={
                  oculto() || s().fase === "entrada"
                    ? "?"
                    : `${s().probados} de ${s().totalPares}`
                }
                activa={s().fase === "pares" || s().fase === "salto"}
              />
              <Dato
                nombre="Transformar"
                valor={conMiles(s().libro.transformar)}
                activa={s().fase === "ordena"}
              />
              <Dato
                nombre="Resolver"
                valor={conMiles(s().libro.resolver)}
                activa={s().fase === "punteros"}
              />
            </>
          )}
        </Show>
        <Show when={pesos()}>
          {(p) => (
            <>
              <Dato
                nombre="Vértices"
                valor={String(
                  p().original.vertices.length +
                    p()
                      .red.cadenas.filter((x) => p().hechas.includes(x.arista))
                      .reduce((a, x) => a + x.interiores.length, 0),
                )}
                activa={p().fase === "transforma"}
              />
              <Dato
                nombre="Aristas"
                valor={String(
                  p().red.cadenas.reduce(
                    (a, x) => a + (p().hechas.includes(x.arista) ? x.peso : 1),
                    0,
                  ),
                )}
              />
              <Show
                when={c === "responde"}
                fallback={
                  <Dato
                    nombre="Pesos a leer"
                    valor={String(
                      p().red.cadenas.filter(
                        (x) => !p().hechas.includes(x.arista),
                      ).length,
                    )}
                  />
                }
              >
                <Dato
                  nombre="Transformar y BFS"
                  valor={dato(p().libro.transformar + p().libro.resolver)}
                  activa={p().fase === "capa"}
                />
                <Dato
                  nombre={`Distancia a ${p().destino}`}
                  valor={
                    oculto()
                      ? "?"
                      : String(
                          p().comparacion?.find(
                            (f) => f.vertice === p().destino,
                          )?.bfs ?? "·",
                        )
                  }
                  activa={p().fase === "compara"}
                />
              </Show>
            </>
          )}
        </Show>
      </div>

      <div ref={marco} class="w-full min-w-0">
        <Show when={suma()}>
          {(s) => <EscenarioSuma paso={s} oculto={oculto} ancho={ancho} />}
        </Show>
        <Show when={pesos()}>
          {(p) => <EscenarioPesos paso={p} oculto={oculto} ancho={ancho} />}
        </Show>
      </div>

      <Show
        when={suma() && !["entrada", "pares", "salto"].includes(suma()!.fase)}
      >
        <p class="m-0 type-caption text-muted-foreground">
          Costo = transformar + resolver + traducir ={" "}
          <span class="font-mono">{oculto() ? "?" : conMiles(total())}</span>.
          Traducir no cuesta aquí: los valores son los mismos.
        </p>
      </Show>
      <Show when={!oculto() && ["pares", "salto"].includes(suma()?.fase ?? "")}>
        <p class="m-0 type-caption text-muted-foreground">
          Cada casilla es un par de la lista.
        </p>
      </Show>
      <Show when={pesos()?.comparacion}>
        {(filas) => (
          <ol class="m-0 flex list-none flex-wrap gap-1.5 p-0">
            <For each={filas()}>
              {(f) => (
                <li
                  data-activa={f.bfs === f.real ? undefined : ""}
                  class="escena-estacion rounded-lg px-2 py-1 font-mono text-sm"
                >
                  {f.vertice}: BFS {f.bfs < 0 ? "no llega" : f.bfs}, Dijkstra{" "}
                  {f.real < 0 ? "no llega" : f.real}
                  <span class="sr-only">
                    {f.bfs === f.real ? ", coinciden" : ", no coinciden"}
                  </span>
                </li>
              )}
            </For>
          </ol>
        )}
      </Show>

      <Show when={c === "responde"}>
        <label class="flex min-h-11 items-center gap-2 type-caption">
          <input
            type="checkbox"
            checked={conError()}
            onChange={(e) => alternarError(e.currentTarget.checked)}
          />
          BFS sin transformar (el error)
        </label>
      </Show>

      <CampoDatos
        etiqueta={
          c === "suma"
            ? "Tus números y, al final, la suma que buscas"
            : "Tu grafo: origen->destino peso, de 1 a 6"
        }
        inicial={c === "suma" ? SUMA_INICIAL : PESOS_INICIAL}
        accion={c === "suma" ? "Buscar" : "Transformar"}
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
