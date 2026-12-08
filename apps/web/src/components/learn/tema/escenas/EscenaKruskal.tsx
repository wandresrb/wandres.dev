/** @jsxImportSource solid-js */
import { Show, batch, createMemo, createSignal } from "solid-js";
import { aTexto, type Arista, type Grafo } from "@lib/study/escenas/alg-grafo";
import {
  CIUDADES,
  EMPATES,
  altoDe,
  arbolMinimo,
  grupos,
  juzgarArbol,
  leerGrafo,
  lugaresDe,
  tramo,
  trazarJuzgar,
  trazarKruskal,
  type ModoKruskal,
  type PasoKruskal,
} from "@lib/study/escenas/expansion-minima";
import { DibujoGrafo, type EstadoArista } from "./alg-grafo";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { Lateral } from "./comun";
import { CLASE_RAIZ, NOTA } from "./dijkstra-partes";
import {
  CAMPO_GRAFO,
  EJEMPLOS_GRAFO,
  Fichas,
  Manchas,
  type ItemFicha,
} from "./expansion-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "traza" | "corte" | "errores" | "juzgar";

type Linea = { texto: string; fases?: readonly PasoKruskal["fase"][] };

const CODIGO: Linea[] = [
  { texto: "función kruskal(V, aristas):" },
  { texto: "    ordenar aristas por (peso, u, v)", fases: ["inicio"] },
  { texto: "    árbol ← lista vacía", fases: ["inicio"] },
  { texto: "    para cada arista (u, v, p) en aristas:", fases: ["mira"] },
  {
    texto: "        si u y v están en grupos distintos:",
    fases: ["mira", "rechaza"],
  },
  { texto: "            agregar (u, v, p) a árbol", fases: ["acepta"] },
  { texto: "            unir los grupos de u y de v", fases: ["acepta"] },
  { texto: "    devolver árbol", fases: ["fin"] },
];

const CODIGO_JUZGAR: Linea[] = [
  { texto: "función es_minimo(T, grafo):" },
  { texto: "    si T no tiene V − 1 aristas:", fases: ["juzga"] },
  { texto: "        devolver falso" },
  { texto: "    si T no conecta todos los vértices:", fases: ["juzga"] },
  { texto: "        devolver falso" },
  { texto: "    devolver peso(T) = peso(kruskal(grafo))", fases: ["juzga"] },
];

const leerLineas = (c: Capitulo, modo: ModoKruskal): Linea[] => {
  if (c === "juzgar") return CODIGO_JUZGAR;
  if (modo === "sin-ordenar")
    return CODIGO.map((l, k) =>
      k === 1 ? { texto: "    # no ordena: el error" } : l,
    );
  if (modo === "sin-ciclo")
    return CODIGO.map((l, k) =>
      k === 4 ? { texto: "        # no mira el ciclo: el error" } : l,
    );
  return CODIGO;
};

export default function EscenaKruskal(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const inicial = c === "juzgar" ? EMPATES : CIUDADES;
  const [g, setG] = createSignal<Grafo>(inicial);
  const [modo, setModo] = createSignal<ModoKruskal>("sin-ordenar");
  const [mias, setMias] = createSignal<readonly Arista[]>(arbolMinimo(inicial));
  const [error, setError] = createSignal("");
  const pasosDe = (d: Grafo) =>
    c === "juzgar"
      ? trazarJuzgar(d)
      : trazarKruskal(d, {
          ...(c === "errores" ? { modo: modo() } : {}),
          preguntar: c === "traza",
          corte: c === "corte",
        });
  const r = usarPasos<PasoKruskal>(
    () => raiz,
    () => pasosDe(inicial),
  );
  const paso = r.paso;
  const vista = () => (paso().libre ? mias() : paso().arbol);
  const juicio = createMemo(() => juzgarArbol(g(), vista()));
  const actual = () => paso().orden[paso().k];

  const enviar = (texto: string) => {
    const l = leerGrafo(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setG(l.grafo);
      setMias(arbolMinimo(l.grafo));
      r.cargar(pasosDe(l.grafo));
    });
  };
  const alternar = (x: Arista) =>
    setMias((m) => (m.includes(x) ? m.filter((y) => y !== x) : [...m, x]));

  const arista = (x: Arista): EstadoArista => {
    const p = paso();
    if (x === actual())
      return p.fase === "rechaza"
        ? { tono: "alerta", resaltada: true }
        : { tono: "foco", resaltada: true };
    if (p.ciclo.includes(x)) return { tono: "hecha", resaltada: true };
    if (vista().includes(x)) return { tono: "hecha" };
    if (p.corte) return { tono: p.cruzan.includes(x) ? "normal" : "apagada" };
    return p.fase === "juzga" ? { tono: "apagada" } : {};
  };
  const fichas = (): ItemFicha[] =>
    paso().orden.map((x, k) => ({
      clave: k,
      texto: `${tramo(x)} · ${x.peso}`,
      estado:
        k === paso().k && paso().veredictos[k] === "pendiente"
          ? "foco"
          : paso().veredictos[k] === "acepta"
            ? k === paso().k
              ? "foco"
              : "hecha"
            : paso().veredictos[k] === "rechaza"
              ? "fuera"
              : "normal",
    }));
  const veredicto = () => {
    if (!paso().libre) return undefined;
    const j = juicio();
    if (j.cuantas !== g().vertices.length - 1)
      return `Tiene ${j.cuantas} aristas y un árbol de ${g().vertices.length} vértices lleva ${g().vertices.length - 1}.`;
    if (!j.conecta) return "Tiene las aristas justas, pero no conecta todo.";
    return j.esMinimo
      ? `Es mínimo: pesa ${j.peso}, igual que el de Kruskal.`
      : `Es un árbol, pero no es mínimo: pesa ${j.peso} y el de Kruskal, ${j.minimo}.`;
  };
  const lineas = () =>
    leerLineas(c, modo()).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={c === "errores"}>
        <Selector
          etiqueta="Qué paso te saltas"
          opciones={[
            { id: "sin-ordenar", nombre: "No ordenar" },
            { id: "sin-ciclo", nombre: "No mirar el ciclo" },
            { id: "correcto", nombre: "Ninguno" },
          ]}
          valor={modo}
          alElegir={(v) =>
            batch(() => {
              setModo(v);
              r.cargar(pasosDe(g()));
            })
          }
        />
      </Show>
      <Show
        when={c === "juzgar"}
        fallback={
          <div class="flex flex-wrap items-stretch gap-2">
            <Dato
              nombre="Aceptadas"
              valor={`${paso().arbol.length} de ${g().vertices.length - 1}`}
              activa={paso().fase === "acepta"}
            />
            <Dato nombre="Grupos" valor={String(paso().trozos.length)} />
            <Dato nombre="Peso" valor={String(paso().peso)} />
            <Show when={c === "errores"}>
              <Dato nombre="Mínimo" valor={String(paso().minimo)} />
            </Show>
          </div>
        }
      >
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato
            nombre={`Aristas (V − 1 = ${g().vertices.length - 1})`}
            valor={String(juicio().cuantas)}
          />
          <Dato nombre="¿Conecta?" valor={juicio().conecta ? "Sí" : "No"} />
          <Dato nombre="Peso" valor={String(juicio().peso)} />
          <Dato nombre="Peso de Kruskal" valor={String(juicio().minimo)} />
        </div>
      </Show>

      <DibujoGrafo
        grafo={g}
        descripcion={() =>
          `${paso().trozos.length} grupos. Árbol: ${vista().map(tramo).join(", ") || "vacío"}.`
        }
        alto={(ancho) => altoDe(g())(ancho)}
        colocacion={(caja) => lugaresDe(g())(caja)}
        arista={arista}
        fondo={(caja) => (
          <>
            <Manchas
              lugares={lugaresDe(g())(caja)}
              trozos={() => (paso().corte ? [paso().corte!] : [])}
              aristas={() => paso().arbol}
              solos
              oro
            />
            <Manchas
              lugares={lugaresDe(g())(caja)}
              trozos={() =>
                paso().libre ? grupos(g().vertices, mias()) : paso().trozos
              }
              aristas={vista}
            />
          </>
        )}
        {...(paso().libre ? { alElegirArista: alternar } : {})}
      />

      <Show when={c !== "juzgar"}>
        <Fichas
          titulo="Aristas, en el orden en que se revisan"
          items={fichas}
        />
        <p class={NOTA}>
          {c === "corte"
            ? "Lo dorado es el grupo que se separa del resto en cada corte."
            : "Lo sombreado son los grupos: dos vértices en la misma sombra ya están conectados."}
        </p>
      </Show>
      <Show when={paso().libre}>
        <p class={NOTA}>Toca una arista para ponerla o quitarla de tu árbol.</p>
      </Show>

      <CampoDatos
        etiqueta={CAMPO_GRAFO}
        inicial={aTexto(inicial)}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_GRAFO}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={veredicto()}>
          <p class="m-0 type-body font-semibold">{veredicto()}</p>
        </Show>
      </Lateral>
    </div>
  );
}
