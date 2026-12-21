/** @jsxImportSource @solidjs/web */
import { Show, createSignal, flush } from "solid-js";
import {
  CONEXION,
  INVERTIDA,
  PAR,
  PAR_MAL,
  correr,
  guardar,
  guardarConPregunta,
  pasosDe,
  type Capitulo as C,
  type Clase,
  type FallaGuardar,
  type PasoClase,
  type VersionGuardar,
} from "@lib/study/escenas/cpp-destruccion";
import { EscenaMemoria } from "./cpp-memoria";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "camino-c" | "camino-cpp" | "libre";

const CLASES: Record<string, Clase> = {
  Conexion: CONEXION,
  "Conexion, declaración invertida": INVERTIDA,
  Par: PAR,
  ParMal: PAR_MAL,
};
const NOMBRES = Object.keys(CLASES).map((id) => ({ id, texto: id }));
const FALLAS = (c: Clase) => [
  { id: "", texto: "nada" },
  ...c.partes.map((p) => {
    const id = p.valor ?? p.nombre;
    return { id, texto: p.nombre };
  }),
];
const VERSIONES: { id: VersionGuardar; texto: string }[] = [
  { id: "olvido", texto: "C, con un olvido" },
  { id: "c", texto: "C, bien escrito" },
  { id: "cpp", texto: "C++ con RAII" },
];
const FALLOS_GUARDAR: { id: FallaGuardar; texto: string }[] = [
  { id: "", texto: "nada" },
  { id: "archivo", texto: "abrir el archivo" },
  { id: "bufer", texto: "reservar el búfer" },
  { id: "preparar", texto: "preparar" },
];

const RETOS_CLASE = [
  { id: "medias", texto: "Haz que falle una parte con otra ya construida." },
  { id: "nada", texto: "Haz que no se destruya nada." },
  { id: "fuga", texto: "Provoca una fuga con un constructor que lanza." },
  { id: "sin-orden", texto: "Haz que una parte use a otra que aún no existe." },
] as const;
const RETOS_CAMINO = [
  { id: "fuga", texto: "Encuentra el camino que deja un recurso tomado." },
  {
    id: "limpio",
    texto:
      "Con esa misma falla, sal sin fuga y sin escribir una línea por camino.",
  },
] as const;

const conCodigo = (r: {
  pasos: readonly PasoClase[];
  codigo: readonly string[];
}) => r.pasos.map((p) => ({ ...p, codigo: r.codigo }));

export default function EscenaDestruccion(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [clase, setClase] = createSignal(NOMBRES[0]!.id);
  const [falla, setFalla] = createSignal("");
  const [version, setVersion] = createSignal<VersionGuardar>(
    props.capitulo === "camino-cpp" ? "cpp" : "olvido",
  );
  const [fallaG, setFallaG] = createSignal<FallaGuardar>("preparar");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const c = props.capitulo;
  const esCamino = c === "camino-c" || c === "camino-cpp";

  const correrClase = () => {
    const def = CLASES[clase()]!;
    const pasos = correr(def, falla() || undefined).pasos;
    return pasos.map((p) => ({ ...p, codigo: def.codigo }));
  };
  const inicial = (): readonly PasoClase[] => {
    if (c === "libre") return correrClase();
    if (c === "camino-c") return conCodigo(guardarConPregunta("olvido"));
    if (c === "camino-cpp") return conCodigo(guardarConPregunta("cpp"));
    const def = {
      miembros: CONEXION,
      invertida: INVERTIDA,
      constructor: CONEXION,
      par: PAR_MAL,
    }[c];
    return pasosDe(c).map((p) => ({ ...p, codigo: def.codigo }));
  };
  const t = usarTraza({ ancla: () => raiz, inicial });

  const lograr = (ids: readonly string[]) =>
    setLogrados(new Set([...logrados(), ...ids]));
  const recorrerClase = () => {
    const pasos = correrClase();
    const final = pasos.at(-1)!.foto;
    const destruidas = final.salida.filter((l) => /^(destruye|cerrar)/.test(l));
    lograr([
      ...(falla() && destruidas.length ? ["medias"] : []),
      ...(falla() && !destruidas.length ? ["nada"] : []),
      ...(final.fallo?.id === "fuga" ? ["fuga"] : []),
      ...(pasos.some((p) => p.foto.fallo?.id === "sin-orden")
        ? ["sin-orden"]
        : []),
    ]);
    t.poner(pasos, true);
  };
  const recorrerCamino = () => {
    const pasos = conCodigo(guardar(version(), fallaG()));
    const final = pasos.at(-1)!.foto;
    lograr([
      ...(final.fallo?.id === "fuga" ? ["fuga"] : []),
      ...(version() === "cpp" && fallaG() === "preparar" ? ["limpio"] : []),
    ]);
    t.poner(pasos, true);
  };

  const opcionesClase = () => FALLAS(CLASES[clase()]!);
  return (
    <EscenaMemoria
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Objeto y sus partes"
      traza={t}
      codigo={() => []}
    >
      {c === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Clase"
              valor={clase}
              opciones={NOMBRES}
              alCambiar={(v) => {
                setClase(v);
                setFalla("");
                flush();
                recorrerClase();
              }}
            />
            <Show when={clase()} keyed>
              <Selector
                nombre="Qué falla"
                valor={falla}
                opciones={opcionesClase()}
                alCambiar={(v) => {
                  setFalla(v);
                  flush();
                  recorrerClase();
                }}
              />
            </Show>
          </div>
          <Retos retos={RETOS_CLASE} logrados={logrados} />
        </>
      )}
      {esCamino && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Versión"
              valor={version}
              opciones={VERSIONES}
              alCambiar={(v) => {
                setVersion(v);
                flush();
                recorrerCamino();
              }}
            />
            <Selector
              nombre="Qué falla"
              valor={fallaG}
              opciones={FALLOS_GUARDAR}
              alCambiar={(v) => {
                setFallaG(v);
                flush();
                recorrerCamino();
              }}
            />
          </div>
          <Retos retos={RETOS_CAMINO} logrados={logrados} />
        </>
      )}
    </EscenaMemoria>
  );
}
