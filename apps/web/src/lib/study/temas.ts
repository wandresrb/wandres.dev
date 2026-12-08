import { getCollection } from "astro:content";
import {
  assembleTema,
  type Tema,
  type TemaArmado,
  type TemaEjercicio,
} from "./tema-model";

type Ref = { id: string };

function temaPlano(
  tema: Omit<Tema, "practicaControlada"> & {
    practicaControlada: (Omit<
      Tema["practicaControlada"][number],
      "exerciseId"
    > & {
      exerciseId?: Ref | undefined;
    })[];
  },
): Tema {
  return {
    ...tema,
    practicaControlada: tema.practicaControlada.map((p) => ({
      ...p,
      exerciseId: p.exerciseId?.id,
    })),
  };
}

function ejercicioPlano<
  E extends { errores?: Record<string, Ref> | undefined },
>(ejercicio: E): TemaEjercicio {
  const { errores, ...resto } = ejercicio;
  return {
    ...resto,
    ...(errores && {
      errores: Object.fromEntries(
        Object.entries(errores).map(([choice, e]) => [choice, e.id]),
      ),
    }),
  } as unknown as TemaEjercicio;
}

async function loadTemas(): Promise<TemaArmado[]> {
  const [temas, textos, ejercicios, conceptos] = await Promise.all([
    getCollection("studyTemas"),
    getCollection("studyTemaTextos"),
    getCollection("studyTemaEjercicios"),
    getCollection("studyConceptos"),
  ]);
  const temaIds = temas.map((t) => t.data.id);
  if (new Set(temaIds).size !== temaIds.length)
    throw new Error("Temas duplicados");
  return temas.map(({ id: path, data: tema }) => {
    if (path !== `${tema.trackId}/temas/${tema.slug}` || tema.id !== path)
      throw new Error(`El tema no está en su carpeta: ${path}`);
    const texto = textos.find((t) => t.id === path)?.body;
    if (texto === undefined) throw new Error(`Falta el texto de ${path}`);
    return assembleTema({
      tema: temaPlano(tema),
      texto,
      ejercicios: ejercicios
        .filter((e) => e.id.startsWith(`${path}/ejercicios/`))
        .map(({ id, data }) => {
          if (data.id !== id.replace("/ejercicios/", "/"))
            throw new Error(`El id de ${id} no coincide con su archivo`);
          return ejercicioPlano(data);
        }),
      conceptos: conceptos.map((c) => c.data),
    });
  });
}

let built: Promise<TemaArmado[]> | undefined;
export function studyTemas(): Promise<TemaArmado[]> {
  return import.meta.env.PROD ? (built ??= loadTemas()) : loadTemas();
}
