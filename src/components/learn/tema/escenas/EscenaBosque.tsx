/** @jsxImportSource solid-js */
import { Show, batch, createMemo, createSignal } from "solid-js";
import { aTexto, type Arista, type Grafo } from "@lib/study/escenas/alg-grafo";
import {
  CIUDADES,
  altoBosque,
  altura,
  alturaMayor,
  colocarBosque,
  leerGrafo,
  leerPares,
  ordenar,
  paresDe,
  tramo,
  trazarFind,
  trazarUF,
  type FaseUF,
  type PasoUF,
} from "@lib/study/escenas/expansion-minima";
import { DibujoGrafo, RADIO, type EstadoArista } from "./alg-grafo";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { Lateral } from "./comun";
import { CLASE_RAIZ, NOTA } from "./dijkstra-partes";
import {
  CAMPO_GRAFO,
  Casillas,
  EJEMPLOS_GRAFO,
  Fichas,
  type ItemFicha,
} from "./expansion-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "bosque" | "rango" | "compresion" | "traza";

type Linea = { texto: string; fases?: readonly FaseUF[] };

const CODIGO_FIND: Linea[] = [
  { texto: "función find(x):", fases: ["arista"] },
  { texto: "    raíz ← x" },
  { texto: "    mientras padre[raíz] ≠ raíz:", fases: ["sube"] },
  { texto: "        raíz ← padre[raíz]", fases: ["sube"] },
  { texto: "    mientras padre[x] ≠ x:   # compresión", fases: ["comprime"] },
  { texto: "        siguiente ← padre[x]", fases: ["comprime"] },
  { texto: "        padre[x] ← raíz", fases: ["comprime"] },
  { texto: "        x ← siguiente", fases: ["comprime"] },
  { texto: "    devolver raíz", fases: ["raiz"] },
];

const CODIGO_UNION: Linea[] = [
  { texto: "función union(a, b):", fases: ["arista"] },
  { texto: "    ra ← find(a)", fases: ["arista", "fila"] },
  { texto: "    rb ← find(b)", fases: ["arista", "fila"] },
  { texto: "    si ra = rb: devolver falso", fases: ["rechaza"] },
  { texto: "    si rango[ra] < rango[rb]:", fases: ["une"] },
  { texto: "        padre[ra] ← rb", fases: ["une"] },
  { texto: "    si no, si rango[ra] > rango[rb]:", fases: ["une"] },
  { texto: "        padre[rb] ← ra", fases: ["une"] },
  { texto: "    si no:", fases: ["empate"] },
  { texto: "        padre[rb] ← ra", fases: ["empate"] },
  { texto: "        rango[ra] ← rango[ra] + 1", fases: ["empate"] },
  { texto: "    devolver verdadero", fases: ["fin"] },
];

const CODIGO_SIN: Linea[] = [
  { texto: "función union(a, b):", fases: ["arista"] },
  { texto: "    ra ← find(a)", fases: ["arista"] },
  { texto: "    rb ← find(b)", fases: ["arista"] },
  { texto: "    si ra = rb: devolver falso", fases: ["rechaza"] },
  { texto: "    padre[ra] ← rb", fases: ["une"] },
  { texto: "    devolver verdadero", fases: ["fin"] },
];

const SIN_COMPRESION = CODIGO_FIND.filter(
  (l) => !l.fases?.includes("comprime"),
);

const CADENA = "0-1, 1-2, 2-3, 3-4, 4-5";

const INICIAL: Record<Exclude<Capitulo, "traza">, string> = {
  bosque: "0-1, 2-3, 1-3, 4-5, 3-5",
  rango: CADENA,
  compresion: CADENA,
};

const EJEMPLOS = [
  { nombre: "Una cadena", texto: CADENA },
  { nombre: "De dos en dos", texto: "0-1, 2-3, 4-5, 0-2, 0-4" },
  { nombre: "Con un rechazo", texto: "a-b, b-c, a-c" },
  { nombre: "Un lazo", texto: "a-a" },
];

const profundo = (padre: readonly number[], x: number): number =>
  padre[x] === x ? 0 : 1 + profundo(padre, padre[x]!);

export default function EscenaBosque(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const traza = c === "traza";
  const primero = traza
    ? undefined
    : leerPares(INICIAL[c as Exclude<Capitulo, "traza">]);
  const arranque = () => {
    if (primero?.ok) return primero;
    return paresDe(CIUDADES, ordenar(CIUDADES));
  };
  const [g, setG] = createSignal<Grafo>(CIUDADES);
  const [datos, setDatos] = createSignal(arranque());
  const [conRango, setConRango] = createSignal(false);
  const [comprime, setComprime] = createSignal(true);
  const [error, setError] = createSignal("");

  const inicioCompresion = (
    d: ReturnType<typeof arranque>,
    conMejora: boolean,
    preguntar: boolean,
  ) => {
    const armado = trazarUF(d.nombres, d.pares, {
      rango: false,
      compresion: false,
      detalle: "arista",
    }).at(-1)!;
    const hondo = armado.padre.reduce(
      (m, _, x) =>
        profundo(armado.padre, x) > profundo(armado.padre, m) ? x : m,
      0,
    );
    return [
      {
        ...armado,
        texto: `Este árbol quedó alto: el ${d.nombres[hondo]} tiene ${profundo(armado.padre, hondo)} padres sobre él. Cada find desde ahí paga todo ese camino.`,
      },
      ...trazarFind(
        d.nombres,
        armado.padre,
        armado.rango,
        hondo,
        conMejora,
        preguntar,
      ),
    ];
  };
  const pasosDe = (d: ReturnType<typeof arranque>): PasoUF[] => {
    if (c === "compresion") return inicioCompresion(d, comprime(), true);
    if (traza)
      return trazarUF(d.nombres, d.pares, {
        detalle: "arista",
        preguntar: true,
      });
    return trazarUF(d.nombres, d.pares, {
      rango: c === "rango" && conRango(),
      compresion: false,
    });
  };
  const r = usarPasos<PasoUF>(
    () => raiz,
    () => pasosDe(datos()),
  );
  const paso = r.paso;
  const nombres = () => datos().nombres;
  const nom = (i: number) => nombres()[i]!;

  const enviar = (texto: string) => {
    if (traza) {
      const l = leerGrafo(texto, 6);
      if (!l.ok) return setError(l.error);
      setError("");
      const d = paresDe(l.grafo, ordenar(l.grafo));
      return batch(() => {
        setG(l.grafo);
        setDatos(d);
        r.cargar(pasosDe(d));
      });
    }
    const l = leerPares(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setDatos(l);
      r.cargar(pasosDe(l));
    });
  };
  const buscarNodo = (id: string) => {
    const x = nombres().indexOf(id);
    const fin = r.pasos().at(-1)!;
    r.cargar(trazarFind(nombres(), fin.padre, fin.rango, x, comprime()));
  };

  const flechas = new Map<string, Arista>();
  const flecha = (a: string, b: string) => {
    const k = `${a}|${b}`;
    if (!flechas.has(k)) flechas.set(k, { a, b });
    return flechas.get(k)!;
  };
  const grafo = createMemo<Grafo>(() => ({
    vertices: nombres(),
    dirigido: true,
    aristas: paso().padre.flatMap((p, x) =>
      p === x ? [] : [flecha(nom(x), nom(p))],
    ),
  }));
  const prof = createMemo<number>(
    (antes) => Math.max(c === "compresion" ? antes : 1, alturaMayor(r.pasos())),
    1,
  );

  const vertice = (id: string) => {
    const p = paso();
    const i = nombres().indexOf(id);
    const esRaiz = p.padre[i] === i;
    const r2 = p.rango[i] ?? 0;
    return {
      tono:
        p.x === i
          ? ("foco" as const)
          : p.camino.includes(i)
            ? ("espera" as const)
            : esRaiz
              ? ("hecho" as const)
              : ("normal" as const),
      resaltado: p.escritas.includes(i),
      nota: esRaiz && r2 > 0 && (traza || conRango()) ? `r${r2}` : undefined,
      detalle: esRaiz ? "raíz" : `hijo de ${nom(p.padre[i]!)}`,
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    const i = nombres().indexOf(a.a);
    const j = nombres().indexOf(a.b);
    if (p.escritas.includes(i)) return { tono: "foco", resaltada: true };
    const k = p.camino.indexOf(i);
    if (k >= 0 && p.camino[k + 1] === j)
      return { tono: "hecha", resaltada: true };
    return { tono: "normal" };
  };
  const fichas = (): ItemFicha[] => {
    const orden = ordenar(g());
    return orden.map((x, k) => ({
      clave: k,
      texto: tramo(x),
      estado:
        k === paso().k
          ? "foco"
          : paso().k < 0 && paso().fase !== "inicio"
            ? "hecha"
            : k < paso().k
              ? "hecha"
              : "normal",
    }));
  };
  const lineas = () => {
    const usa = traza || (c === "rango" && conRango());
    const find =
      c === "compresion" && comprime()
        ? CODIGO_FIND
        : traza
          ? CODIGO_FIND
          : SIN_COMPRESION;
    const union = c === "compresion" ? [] : usa ? CODIGO_UNION : CODIGO_SIN;
    return [...find, ...union].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={c === "rango"}>
        <Selector
          etiqueta="Al unir dos raíces"
          opciones={[
            { id: "no", nombre: "Colgar sin mirar" },
            { id: "si", nombre: "Unión por rango" },
          ]}
          valor={() => (conRango() ? "si" : "no")}
          alElegir={(v) =>
            batch(() => {
              setConRango(v === "si");
              r.cargar(pasosDe(datos()));
            })
          }
        />
      </Show>
      <Show when={c === "compresion"}>
        <Selector
          etiqueta="Al terminar find"
          opciones={[
            { id: "si", nombre: "Comprimir el camino" },
            { id: "no", nombre: "Dejarlo como está" },
          ]}
          valor={() => (comprime() ? "si" : "no")}
          alElegir={(v) =>
            batch(() => {
              setComprime(v === "si");
              r.cargar(pasosDe(datos()));
            })
          }
        />
      </Show>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Altura" valor={String(altura(paso().padre))} />
        <Dato
          nombre="Saltos de este find"
          valor={String(paso().saltosFind)}
          activa={paso().fase === "sube"}
        />
        <Show
          when={c === "compresion"}
          fallback={<Dato nombre="Uniones" valor={String(paso().uniones)} />}
        >
          <Dato
            nombre="Nodos comprimidos"
            valor={String(paso().escritas.length)}
            activa={paso().fase === "comprime"}
          />
        </Show>
      </div>

      <DibujoGrafo
        grafo={grafo}
        descripcion={() =>
          `Bosque: padre = ${paso()
            .padre.map(nom)
            .join(", ")}. Altura ${altura(paso().padre)}.`
        }
        alto={() => altoBosque(prof(), RADIO)}
        colocacion={(caja) => colocarBosque(paso().padre, nombres(), caja)}
        vertice={vertice}
        arista={arista}
        {...(c === "compresion"
          ? { alElegirVertice: buscarNodo, elegible: () => !r.espera() }
          : {})}
      />

      <Casillas
        titulo="padre, el único array que se guarda"
        indices={nombres}
        valores={() => paso().padre.map(nom)}
        foco={() => paso().escritas}
      />
      <Show when={traza || conRango()}>
        <Casillas
          titulo="rango"
          indices={nombres}
          valores={() => paso().rango.map(String)}
          foco={() => []}
        />
      </Show>
      <Show when={traza}>
        <Fichas titulo="Aristas, en el orden de Kruskal" items={fichas} />
      </Show>

      <p class={NOTA}>
        {c === "compresion"
          ? "Cada flecha apunta al padre. Toca un nodo para hacer find desde él."
          : "Cada flecha apunta al padre. Una raíz no tiene flecha: es su propio padre. r2 junto a una raíz es su rango."}
      </p>

      <Show
        when={traza}
        fallback={
          <CampoDatos
            etiqueta="Tus uniones: parejas como a-b, hasta 6 vértices"
            inicial={INICIAL[c as Exclude<Capitulo, "traza">]}
            accion="Ejecutar"
            error={error}
            alEnviar={enviar}
            ejemplos={EJEMPLOS}
          />
        }
      >
        <CampoDatos
          etiqueta={`${CAMPO_GRAFO}, hasta 6 vértices`}
          inicial={aTexto(CIUDADES)}
          accion="Ejecutar"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS_GRAFO.slice(0, 3)}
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
