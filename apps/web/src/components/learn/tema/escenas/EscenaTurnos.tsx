/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { Arista, Caja } from "@lib/study/escenas/alg-grafo";
import {
  DESTINO,
  ORIGEN,
  TEXTO_TURNOS,
  TURNOS,
  altoTurnos,
  claveDe,
  colocarColumnas,
  columnasTurnos,
  enCamino,
  flechas,
  leerTurnos,
  redDeTurnos,
  subredDe,
  trazarConstruirRed,
  trazarReasigna,
  trazarVorazTurnos,
  type Cupo,
  type Disponibilidad,
  type PasoTurnos,
} from "@lib/study/escenas/flujo-maximo";
import type { EstadoArista, EstadoVertice } from "./alg-grafo";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { Lateral } from "./comun";
import { Fichas, type ItemFicha } from "./expansion-partes";
import { NOTA, RedReal } from "./flujo-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "voraz" | "construye" | "reasigna" | "tuyo";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const CODIGO_VORAZ = [
  { texto: "función repartir(personas):" },
  { texto: "    para cada persona p:", fases: ["toma", "sin-turno"] },
  {
    texto: "        darle el primer turno libre que pueda",
    fases: ["toma", "sin-turno"],
  },
  { texto: "    devolver lo repartido", fases: ["cuenta"] },
];

const CODIGO_RED = [
  { texto: "función turnos(personas, turnos):" },
  { texto: "    para cada persona p: s → p con capacidad 1" },
  { texto: "    si p puede x: p → x con capacidad 1" },
  { texto: "    para cada turno x: x → t con capacidad 1" },
  {
    texto: "    f ← flujo_maximo(red, s, t)",
    fases: ["lista", "busca", "aplica"],
  },
  {
    texto: "    devolver las aristas p → x con flujo 1",
    fases: ["fin"],
  },
];

const LINEA_CONSTRUYE = [2, 1, 3, 5];

const CUPO_UNO: Cupo = { porPersona: 1, porTurno: 1 };

const trazar = (c: Capitulo, d: Disponibilidad, cupo: Cupo) =>
  c === "voraz"
    ? trazarVorazTurnos(d, cupo)
    : c === "construye"
      ? trazarConstruirRed(d, cupo)
      : trazarReasigna(d, cupo, c === "reasigna");

export default function EscenaTurnos(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [d, setD] = createSignal<Disponibilidad>(TURNOS);
  const [cupo, setCupo] = createSignal<Cupo>(CUPO_UNO);
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoTurnos>(
    () => raiz,
    () => trazar(c, TURNOS, CUPO_UNO),
  );
  const paso = r.paso;
  const red = createMemo(() => redDeTurnos(d(), cupo()));
  const visible = createMemo(() => subredDe(red(), paso().nivel));

  const recargar = (nuevo: Disponibilidad, nc: Cupo) => {
    setError("");
    setD(nuevo);
    setCupo(nc);
    r.cargar(trazar(c, nuevo, nc));
  };
  const enviar = (texto: string) => {
    const l = leerTurnos(texto);
    if (!l.ok) return setError(l.error);
    recargar(l.datos, cupo());
  };

  const contraria = (x: Arista) => enCamino(paso().camino, x.b, x.a);
  const arista = (x: Arista): EstadoArista => {
    const p = paso();
    const conAgua = (p.flujo[claveDe(x)] ?? 0) > 0;
    const unos = cupo().porPersona === 1 && cupo().porTurno === 1;
    const rotulo =
      unos || (x.a !== ORIGEN && x.b !== DESTINO)
        ? ""
        : `${p.flujo[claveDe(x)] ?? 0}/${x.peso}`;
    if (contraria(x))
      return { rotulo, tono: "foco", resaltada: true, flecha: "b-a" };
    if (enCamino(p.camino, x.a, x.b))
      return { rotulo, tono: "foco", resaltada: true };
    return { rotulo, ...(conAgua ? { tono: "hecha" as const } : {}) };
  };
  const vertice = (v: string): EstadoVertice => {
    const p = paso();
    if (p.fuera?.includes(v)) return { tono: "alerta", detalle: "sin turno" };
    const asignado = p.asignadas.some((a) => a.persona === v || a.turno === v);
    return asignado ? { tono: "hecho", detalle: "con pareja" } : {};
  };
  const items = (): ItemFicha[] =>
    paso().asignadas.map((a) => ({
      clave: `${a.persona}|${a.turno}`,
      texto: `${a.persona} → ${a.turno}`,
      estado: "normal",
    }));
  const lineas = () =>
    (c === "voraz" ? CODIGO_VORAZ : CODIGO_RED).map((l, k) => ({
      texto: l.texto,
      activa:
        !r.espera() &&
        (c === "construye"
          ? k === LINEA_CONSTRUYE[r.i()]
          : (l.fases?.includes(paso().fase) ?? false)),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show when={c === "tuyo"}>
        <Selector
          etiqueta="Turnos que puede hacer cada persona"
          opciones={[
            { id: "1", nombre: "1" },
            { id: "2", nombre: "2" },
            { id: "3", nombre: "3" },
          ]}
          valor={() => String(cupo().porPersona) as "1" | "2" | "3"}
          alElegir={(v) => recargar(d(), { ...cupo(), porPersona: Number(v) })}
        />
        <Selector
          etiqueta="Personas que necesita cada turno"
          opciones={[
            { id: "1", nombre: "1" },
            { id: "2", nombre: "2" },
          ]}
          valor={() => String(cupo().porTurno) as "1" | "2"}
          alElegir={(v) => recargar(d(), { ...cupo(), porTurno: Number(v) })}
        />
      </Show>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Asignados"
          valor={String(paso().valor)}
          activa={paso().fase === "aplica" || paso().fase === "toma"}
        />
        <Show when={c !== "construye"}>
          <Dato
            nombre="Se puede llegar a"
            valor={
              paso().fase === "fin" ||
              (c === "voraz" && r.i() === r.pasos().length - 1)
                ? String(paso().maximo)
                : "?"
            }
          />
        </Show>
      </div>
      <RedReal
        g={visible}
        flujo={() => paso().flujo}
        alto={(ancho) => altoTurnos(d(), ancho)}
        colocacion={(caja: Caja) =>
          colocarColumnas(columnasTurnos(d(), paso().nivel), caja)
        }
        descripcion={() =>
          paso().camino.length
            ? `Camino ${flechas(paso().camino)}.`
            : `Asignados: ${
                paso()
                  .asignadas.map((a) => `${a.persona} a ${a.turno}`)
                  .join(", ") || "nadie"
              }.`
        }
        vertice={vertice}
        arista={arista}
      />
      <Show when={c !== "construye"}>
        <Fichas titulo="Quién hace qué" items={items} vacia="Nadie todavía." />
      </Show>
      <p class={NOTA}>
        {c === "voraz"
          ? "A la izquierda, las personas; a la derecha, los turnos. Una línea dice que esa persona puede hacer ese turno."
          : "Una flecha dorada al revés es una arista de regreso: alguien cambia de plan."}
      </p>
      <Show when={c === "tuyo"}>
        <CampoDatos
          etiqueta="Quién puede qué: persona, dos puntos y sus turnos"
          inicial={TEXTO_TURNOS}
          accion="Asignar"
          error={error}
          alEnviar={enviar}
          ejemplos={[
            { nombre: "Los del tema", texto: TEXTO_TURNOS },
            {
              nombre: "Dos quieren lo mismo",
              texto: "Ana: lun; Beto: lun; Cami: lun mar",
            },
            {
              nombre: "Cuatro y cuatro",
              texto: "Ana: lun mar; Beto: lun; Cami: mar jue; Dani: vie jue",
            },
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
