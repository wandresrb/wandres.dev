import { studyActivitySchema, type StudyActivity } from "@lib/contract/study";
import { z } from "@lib/contract/zod";

const slug = z.string().regex(/^[a-z][a-z0-9-]*$/);
const contentId = z
  .string()
  .regex(/^[a-z0-9][a-z0-9/-]*$/)
  .max(240);

export const crearTemaSchema = <
  T extends z.ZodType,
  E extends z.ZodType,
>(refs: {
  tema: T;
  ejercicio: E;
}) =>
  z
    .object({
      id: contentId,
      slug,
      trackId: slug,
      lessonId: contentId,
      title: z.string().min(1),
      description: z.string().min(1),
      duration: z.string().optional(),
      level: z.number().int().min(0).optional(),
      order: z.number().int().min(0).optional(),
      clase: z.boolean().optional(),
      secciones: z
        .array(
          z.object({
            id: slug,
            etapa: z.enum(["teoria", "practica"]),
            concepto: slug,
            title: z.string().min(1),
          }),
        )
        .min(2),
      practicaControlada: z
        .array(
          z.object({
            id: slug,
            concepto: slug,
            vuelveA: slug,
            title: z.string().min(1),
            enunciado: z.string().min(1),
            exerciseId: refs.ejercicio.optional(),
          }),
        )
        .default([]),
      espiral: z
        .object({
          retoma: z.array(z.object({ tema: refs.tema })).default([]),
          seRetoma: z.array(z.object({ tema: refs.tema })).default([]),
        })
        .default({ retoma: [], seRetoma: [] }),
    })
    .strict();
export const temaSchema = crearTemaSchema({
  tema: contentId,
  ejercicio: contentId,
});
export type Tema = z.infer<typeof temaSchema>;

const figuraSchema = z.object({
  tipo: z.literal("arbol"),
  arrays: z.array(z.array(z.number().int())).min(1).max(2),
  indices: z.boolean().default(true),
});
export type Figura = z.infer<typeof figuraSchema>;

const crearTemaExtras = <E extends z.ZodType>(error: E) =>
  z.object({
    figura: figuraSchema.optional(),
    calentamiento: z.boolean().optional(),
    tablero: z
      .object({
        m: z.number().int().min(2).max(16),
        claves: z.array(z.number().int()).min(1).max(12),
        crece: z.boolean().optional(),
      })
      .optional(),
    errores: z.record(z.string(), error).optional(),
    verifica: z.record(z.string(), z.unknown()).optional(),
  });

export const crearTemaEjercicioSchema = <E extends z.ZodType>(error: E) =>
  studyActivitySchema.and(crearTemaExtras(error));
export const temaEjercicioSchema = crearTemaEjercicioSchema(slug);
export type TemaEjercicio = StudyActivity &
  z.infer<ReturnType<typeof crearTemaExtras<typeof slug>>>;

export function paraCliente(e: TemaEjercicio): TemaEjercicio {
  const { verifica: _verifica, errores: _errores, ...rest } = e;
  return rest as TemaEjercicio;
}

export function ordenarTemas<T extends { tema: Tema }>(temas: readonly T[]) {
  const clave = ({ tema }: T) => [tema.level ?? 1e6, tema.order ?? 0] as const;
  return [...temas].sort((a, b) => {
    const [la, oa] = clave(a);
    const [lb, ob] = clave(b);
    return la - lb || oa - ob;
  });
}

export const temasListados = <T extends { tema: Tema }>(
  temas: readonly T[],
  trackId: string,
) =>
  ordenarTemas(temas).filter(
    ({ tema }) => tema.trackId === trackId && tema.level !== undefined,
  );

export const conceptoSchema = z.object({
  id: slug,
  nombre: z.object({ es: z.string() }),
  niveles: z
    .record(
      z.string(),
      z.union([
        z.string(),
        z.object({
          texto: z.string(),
          formas: z.record(z.string(), z.string()).optional(),
        }),
      ]),
    )
    .default({}),
});
export type Concepto = z.infer<typeof conceptoSchema>;

export function formasDe(concepto: Concepto) {
  return Object.keys(formasNivel1(concepto));
}
const formasNivel1 = (concepto: Concepto) => {
  const nivel = concepto.niveles["1"];
  return typeof nivel === "object" ? (nivel.formas ?? {}) : {};
};

export interface FormaPractica {
  concepto: string;
  forma: string;
  nombre: string;
  isomorfos: TemaEjercicio[];
}

export interface TemaArmado {
  tema: Tema;
  ejercicios: TemaEjercicio[];
  formas: FormaPractica[];
  conceptos: { id: string; nombre: string }[];
  posiciones: Record<string, number>;
}

const variantOrder = (id: string) => {
  const m = id.match(/^([a-z]+)(\d+)$/);
  return m ? ([m[1]!, Number(m[2])] as const) : ([id, 0] as const);
};

export function assembleTema(input: {
  tema: Tema;
  texto: string;
  ejercicios: TemaEjercicio[];
  conceptos: Concepto[];
}): TemaArmado {
  const { tema, texto, ejercicios, conceptos } = input;
  const fail = (message: string) => {
    throw new Error(`${tema.id}: ${message}`);
  };
  const prefix = `${tema.id}/`;
  const byConcept = new Map(conceptos.map((c) => [c.id, c]));

  const ids = tema.secciones.map((s) => s.id);
  if (new Set(ids).size !== ids.length) fail("secciones duplicadas");
  for (const s of tema.secciones) {
    if (!byConcept.has(s.concepto))
      fail(`concepto desconocido en ${s.id}: ${s.concepto}`);
    if (!texto.includes(`<Seccion id="${s.id}"`))
      fail(`la sección ${s.id} no está en el texto`);
  }
  for (const m of texto.matchAll(/<Seccion id="([^"]+)"/g))
    if (!ids.includes(m[1]!)) fail(`sección sin declarar: ${m[1]}`);
  for (const p of tema.practicaControlada) {
    if (!byConcept.has(p.concepto)) fail(`concepto desconocido en ${p.id}`);
    if (!ids.includes(p.vuelveA))
      fail(`${p.id} vuelve a ${p.vuelveA}, que no existe`);
  }
  if (tema.lessonId !== tema.id) fail("su lessonId es su propio id");

  const exerciseIds = ejercicios.map((e) => e.id);
  if (new Set(exerciseIds).size !== exerciseIds.length)
    fail("ejercicios duplicados");
  for (const e of ejercicios) {
    if (!e.id.startsWith(prefix)) fail(`ejercicio fuera del tema: ${e.id}`);
    if (e.lessonId !== tema.lessonId) fail(`${e.id} no es de ${tema.lessonId}`);
    for (const { concept, form } of e.mastery?.concepts ?? []) {
      const c = byConcept.get(concept);
      if (!c) fail(`${e.id}: concepto desconocido ${concept}`);
      if (!formasDe(c!).includes(form))
        fail(`${e.id}: ${concept} no tiene la forma ${form}`);
    }
    if (e.errores)
      for (const choice of Object.keys(e.errores))
        if (!("choices" in e) || !e.choices.some((c) => c.id === choice))
          fail(`${e.id}: error de una opción que no existe (${choice})`);
  }
  const preguntas = [...texto.matchAll(/<Ejercicio id="([^"]+)"/g)];
  const enTexto = preguntas.map((m) => prefix + m[1]);
  for (const id of enTexto)
    if (!exerciseIds.includes(id)) fail(`ejercicio sin archivo: ${id}`);
  for (const e of ejercicios)
    if (!e.mastery && !enTexto.includes(e.id))
      fail(`${e.id} no declara concepto ni está en una sección`);

  const formas: FormaPractica[] = [];
  const practiceConcepts = [
    ...new Set(
      tema.secciones
        .filter((s) => s.etapa === "practica")
        .map((s) => s.concepto),
    ),
  ];
  for (const concepto of practiceConcepts)
    for (const forma of formasDe(byConcept.get(concepto)!)) {
      const isomorfos = ejercicios
        .filter((e) =>
          e.mastery?.concepts.some(
            (c) => c.concept === concepto && c.form === forma,
          ),
        )
        .sort((a, b) => {
          const [la, na] = variantOrder(a.mastery!.variant);
          const [lb, nb] = variantOrder(b.mastery!.variant);
          return la.localeCompare(lb) || na - nb || a.id.localeCompare(b.id);
        });
      if (!isomorfos.length)
        fail(`la forma ${concepto}/${forma} no tiene ejercicios`);
      if (!texto.includes(`<Practica forma="${forma}"`))
        fail(`la forma ${forma} no tiene hueco en el texto`);
      const nombre = formasNivel1(byConcept.get(concepto)!)[forma]!;
      formas.push({ concepto, forma, nombre, isomorfos });
    }
  for (const m of texto.matchAll(/<Practica forma="([^"]+)"/g))
    if (!formas.some((f) => f.forma === m[1]))
      fail(`hueco de una forma que no existe: ${m[1]}`);

  const posiciones: Record<string, number> = {};
  let seccion = 0;
  for (const m of texto.matchAll(
    /<(Seccion id|Ejercicio id|Practica forma)="([^"]+)"/g,
  )) {
    if (m[1] === "Seccion id") seccion = ids.indexOf(m[2]!) + 1;
    else
      posiciones[m[1] === "Ejercicio id" ? m[2]! : `forma:${m[2]}`] = seccion;
  }

  const conceptosDelTema = practiceConcepts.map((id) => ({
    id,
    nombre: byConcept.get(id)!.nombre.es,
  }));
  return { tema, ejercicios, formas, conceptos: conceptosDelTema, posiciones };
}
