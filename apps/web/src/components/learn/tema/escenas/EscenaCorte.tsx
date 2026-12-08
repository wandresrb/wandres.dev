/** @jsxImportSource solid-js */
import { Match, Show, Switch, batch, createMemo, createSignal } from "solid-js";
import { aTexto, type Arista, type Grafo } from "@lib/study/escenas/alg-grafo";
import {
  CIUDADES,
  altoDe,
  arbolMinimo,
  colocarCorte,
  ladoInicial,
  leerGrafo,
  leerTendido,
  lugaresDe,
  pesoDe,
  tramo,
  trazarCanje,
  trazarCorte,
  trazarMano,
  type PasoCanje,
  type PasoCorte,
  type Partida,
} from "@lib/study/escenas/expansion-minima";
import { DibujoGrafo, type EstadoArista } from "./alg-grafo";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { Lateral } from "./comun";
import { CLASE_RAIZ, NOTA } from "./dijkstra-partes";
import {
  CAMPO_GRAFO,
  EJEMPLOS_GRAFO,
  LineaCorte,
  Manchas,
} from "./expansion-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "mano" | "corte" | "canje";

const ALTO_CORTE = 380;

type Linea = { texto: string; claves?: readonly string[] };

const CODIGO_MANO: Linea[] = [
  { texto: "trozos ← V" },
  { texto: "para cada tramo que eliges:" },
  { texto: "    si une dos trozos:", claves: ["une"] },
  { texto: "        trozos ← trozos − 1", claves: ["une"] },
  { texto: "    si no:", claves: ["ciclo"] },
  { texto: "        cierra un ciclo: sobra uno", claves: ["ciclo"] },
  { texto: "listo cuando trozos = 1", claves: ["listo"] },
];

const CODIGO_CORTE: Linea[] = [
  { texto: "A ← los vértices de un grupo", claves: ["parte", "tuyo"] },
  { texto: "B ← todos los demás", claves: ["parte", "tuyo"] },
  { texto: "cruzan ← aristas con un extremo en A", claves: ["cruzan", "tuyo"] },
  { texto: "             y el otro en B", claves: ["cruzan", "tuyo"] },
  { texto: "e ← la más barata de cruzan", claves: ["barata", "tuyo"] },
  { texto: "# e está en algún árbol mínimo", claves: ["barata", "tuyo"] },
];

const CODIGO_CANJE: Linea[] = [
  { texto: "T ← un árbol de expansión sin e", claves: ["inicio", "puente"] },
  { texto: "agregar e a T", claves: ["agrega"] },
  { texto: "# se forma un ciclo", claves: ["ciclo"] },
  { texto: "f ← otra arista del ciclo que cruza", claves: ["ciclo"] },
  { texto: "quitar f de T", claves: ["quita"] },
  { texto: "# peso(e) ≤ peso(f): T no pesa más", claves: ["quita", "fin"] },
];

const lineasDe = (
  lineas: readonly Linea[],
  clave: () => string,
  espera: () => unknown,
) =>
  lineas.map((l) => ({
    texto: l.texto,
    activa: !espera() && (l.claves?.includes(clave()) ?? false),
  }));

function Mano() {
  let raiz: HTMLDivElement | undefined;
  const g = CIUDADES;
  const minimo = pesoDe(arbolMinimo(g));
  const [mias, setMias] = createSignal<readonly Arista[]>([]);
  const r = usarPasos(
    () => raiz,
    () => trazarMano(g),
  );
  const paso = r.paso;
  const libre = () => paso().fase === "libre" && !r.espera();
  const vista = () => paso().elegidas ?? mias();
  const t = createMemo(() => leerTendido(g, vista()));
  const alternar = (x: Arista) =>
    setMias((m) => (m.includes(x) ? m.filter((y) => y !== x) : [...m, x]));
  const arista = (x: Arista): EstadoArista => {
    if (!vista().includes(x)) return {};
    if (t().masCara === x) return { tono: "alerta", resaltada: true };
    return { tono: "hecha", resaltada: t().ciclo.includes(x) };
  };
  const veredicto = () => {
    if (paso().fase !== "libre" || r.espera() || !mias().length)
      return undefined;
    if (t().masCara)
      return `Hay un ciclo: sin ${tramo(t().masCara!)} conectarías lo mismo.`;
    if (t().trozos.length > 1) return `Quedan ${t().trozos.length} trozos.`;
    return t().peso === minimo
      ? `Todo conectado con ${t().peso}: no se puede gastar menos.`
      : `Todo conectado con ${t().peso}. Se puede gastar menos: cambia algún tramo.`;
  };
  const clave = () =>
    t().ciclo.length ? "ciclo" : t().trozos.length === 1 ? "listo" : "une";
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Trozos"
          valor={String(t().trozos.length)}
          activa={t().trozos.length === 1}
        />
        <Dato nombre="Tramos" valor={String(vista().length)} />
        <Dato nombre="Costo" valor={String(t().peso)} />
      </div>
      <DibujoGrafo
        grafo={() => g}
        descripcion={() =>
          `Mapa de ${g.vertices.length} ciudades con ${vista().length} tramos construidos, en ${t().trozos.length} trozos.`
        }
        alto={altoDe(g)}
        colocacion={lugaresDe(g)}
        arista={arista}
        fondo={(c) => (
          <Manchas
            lugares={lugaresDe(g)(c)}
            trozos={() => t().trozos}
            aristas={vista}
          />
        )}
        {...(libre() ? { alElegirArista: alternar } : {})}
      />
      <p class={NOTA}>Toca una línea para construir o quitar ese tramo.</p>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(CODIGO_MANO, clave, r.espera)}
      >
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

function usarCorte() {
  const [g, setG] = createSignal<Grafo>(CIUDADES);
  const [lado, setLado] = createSignal<ReadonlySet<string>>(
    ladoInicial(CIUDADES),
  );
  const [error, setError] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const moverA = (v: string) => {
    const nuevo = new Set(lado());
    if (!nuevo.delete(v)) nuevo.add(v);
    if (!nuevo.size || nuevo.size === g().vertices.length) {
      setAviso("Cada grupo necesita al menos un vértice.");
      return null;
    }
    setAviso("");
    return nuevo;
  };
  const leer = (texto: string) => {
    const l = leerGrafo(texto);
    if (!l.ok) {
      setError(l.error);
      return null;
    }
    setError("");
    return l.grafo;
  };
  return { g, setG, lado, setLado, error, aviso, moverA, leer };
}

function Corte() {
  let raiz: HTMLDivElement | undefined;
  const c = usarCorte();
  const { g, lado } = c;
  const r = usarPasos<PasoCorte>(
    () => raiz,
    () => trazarCorte(g(), lado()),
  );
  const paso = r.paso;
  const tocar = (v: string) => {
    const nuevo = c.moverA(v);
    if (!nuevo) return;
    const pasos = trazarCorte(g(), nuevo, false);
    batch(() => {
      c.setLado(nuevo);
      r.cargar(pasos);
      r.irA(pasos.length - 1);
    });
  };
  const enviar = (texto: string) => {
    const nuevo = c.leer(texto);
    if (!nuevo) return;
    const l = ladoInicial(nuevo);
    batch(() => {
      c.setG(nuevo);
      c.setLado(l);
      r.cargar(trazarCorte(nuevo, l));
    });
  };
  const arista = (x: Arista): EstadoArista => {
    if (paso().e === x) return { tono: "foco", resaltada: true };
    return paso().cruzan.includes(x) && paso().fase !== "parte"
      ? { tono: "hecha" }
      : { tono: paso().fase === "parte" ? "normal" : "apagada" };
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Aristas que cruzan"
          valor={paso().fase === "parte" ? "—" : String(paso().cruzan.length)}
        />
        <Dato
          nombre="La más barata"
          valor={paso().e ? `${tramo(paso().e!)}, ${paso().e!.peso}` : "—"}
          activa={Boolean(paso().e)}
        />
        <Dato
          nombre="¿En un árbol mínimo?"
          valor={paso().e ? (paso().enMinimo ? "Sí" : "No") : "—"}
        />
      </div>
      <DibujoGrafo
        grafo={g}
        descripcion={() =>
          `Corte: ${paso().lado.join(", ")} a un lado de la línea. Cruzan ${paso().cruzan.map(tramo).join(", ")}.`
        }
        alto={() => ALTO_CORTE}
        colocacion={(caja) => colocarCorte(g(), lado(), caja)}
        arista={arista}
        fondo={(caja) => <LineaCorte caja={caja} />}
        alElegirVertice={tocar}
        elegible={() => !r.espera()}
      />
      <p class={NOTA}>
        {c.aviso() || "Toca un vértice para pasarlo al otro lado de la línea."}
      </p>
      <CampoDatos
        etiqueta={CAMPO_GRAFO}
        inicial={aTexto(CIUDADES)}
        accion="Usar este grafo"
        error={c.error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_GRAFO}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(CODIGO_CORTE, () => paso().fase, r.espera)}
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

function Canje() {
  let raiz: HTMLDivElement | undefined;
  const c = usarCorte();
  const { g, lado } = c;
  const [partida, setPartida] = createSignal<Partida>("ligero");
  const r = usarPasos<PasoCanje>(
    () => raiz,
    () => trazarCanje(g(), lado(), partida()),
  );
  const paso = r.paso;
  const volver = () => r.cargar(trazarCanje(g(), lado(), partida()));
  const tocar = (v: string) => {
    const nuevo = c.moverA(v);
    if (!nuevo) return;
    batch(() => {
      c.setLado(nuevo);
      volver();
    });
  };
  const enviar = (texto: string) => {
    const nuevo = c.leer(texto);
    if (!nuevo) return;
    batch(() => {
      c.setG(nuevo);
      c.setLado(ladoInicial(nuevo));
      volver();
    });
  };
  const arista = (x: Arista): EstadoArista => {
    const p = paso();
    if (p.e === x) return { tono: "foco", resaltada: true };
    if (p.f === x) return { tono: "alerta", resaltada: true };
    if (p.ciclo.includes(x)) return { tono: "hecha", resaltada: true };
    return p.arbol.includes(x) ? { tono: "hecha" } : { tono: "apagada" };
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Peso de T" valor={String(paso().pesoAntes)} />
        <Dato
          nombre="Peso ahora"
          valor={String(paso().peso)}
          activa={paso().fase === "quita"}
        />
        <Dato nombre="e" valor={`${tramo(paso().e)}, ${paso().e.peso}`} />
        <Dato
          nombre="f"
          valor={paso().f ? `${tramo(paso().f!)}, ${paso().f!.peso}` : "—"}
        />
      </div>
      <DibujoGrafo
        grafo={g}
        descripcion={() =>
          `Árbol con las aristas ${paso().arbol.map(tramo).join(", ")}. La arista e es ${tramo(paso().e)}.`
        }
        alto={() => ALTO_CORTE}
        colocacion={(caja) => colocarCorte(g(), lado(), caja)}
        arista={arista}
        fondo={(caja) => <LineaCorte caja={caja} />}
        alElegirVertice={tocar}
        elegible={() => !r.espera()}
      />
      <p class={NOTA}>
        {c.aviso() ||
          "Línea dorada: e. Discontinua roja: f, la que sale. Toca un vértice para mover el corte."}
      </p>
      <Selector
        etiqueta="El árbol T de partida"
        opciones={[
          { id: "ligero", nombre: "El más ligero sin e" },
          { id: "pesado", nombre: "El más pesado sin e" },
        ]}
        valor={partida}
        alElegir={(v) =>
          batch(() => {
            setPartida(v);
            volver();
          })
        }
      />
      <CampoDatos
        etiqueta={CAMPO_GRAFO}
        inicial={aTexto(CIUDADES)}
        accion="Usar este grafo"
        error={c.error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_GRAFO}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(CODIGO_CANJE, () => paso().fase, r.espera)}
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

export default function EscenaCorte(props: { capitulo: Capitulo }) {
  return (
    <Switch>
      <Match when={props.capitulo === "mano"}>
        <Mano />
      </Match>
      <Match when={props.capitulo === "corte"}>
        <Corte />
      </Match>
      <Match when={props.capitulo === "canje"}>
        <Canje />
      </Match>
    </Switch>
  );
}
