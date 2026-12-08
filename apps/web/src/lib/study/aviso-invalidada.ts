export type Idioma = "es";

export interface Sugerida {
  problemId: string;
  variant: string;
}

export interface AvisoInvalidada {
  motivo: string;
  sugerida: Sugerida | null;
}

const MOTIVOS: Record<Idioma, Record<string, string>> = {
  es: {
    "casos-incompletos":
      "Uno de los ejercicios con los que avanzaste en este concepto tenía casos de prueba incompletos, así que ya no cuenta como evidencia.",
    "enunciado-ambiguo":
      "Uno de los ejercicios con los que avanzaste en este concepto tenía un enunciado ambiguo, así que ya no cuenta como evidencia.",
  },
};

const GENERICO: Record<Idioma, string> = {
  es: "Uno de los ejercicios con los que avanzaste en este concepto fue retirado, así que ya no cuenta como evidencia.",
};

const CONSERVADO: Record<Idioma, string> = {
  es: "Tu intento y tu racha se conservan.",
};

const OTRA: Record<Idioma, (sugerida: Sugerida) => string> = {
  es: (sugerida) => `Prueba otra variante: ${sugerida.problemId}.`,
};

const SIN_OTRA: Record<Idioma, string> = {
  es: "Por ahora no hay otra variante disponible para este concepto.",
};

export function textoAviso(
  aviso: AvisoInvalidada,
  idioma: Idioma = "es",
): { explicacion: string; siguiente: string } {
  return {
    explicacion: `${MOTIVOS[idioma][aviso.motivo] ?? GENERICO[idioma]} ${CONSERVADO[idioma]}`,
    siguiente: aviso.sugerida ? OTRA[idioma](aviso.sugerida) : SIN_OTRA[idioma],
  };
}

export interface ConceptoConAviso {
  conceptId: string;
  levels: {
    level: number;
    invalidated?: {
      reason: string | null;
      version: string;
      suggested: Sugerida | null;
    };
  }[];
}

export interface AvisoDeConcepto extends AvisoInvalidada {
  conceptId: string;
  level: number;
}

export function avisosInvalidadas(
  estados: readonly ConceptoConAviso[],
): AvisoDeConcepto[] {
  return estados.flatMap((c) =>
    c.levels.flatMap((l) =>
      l.invalidated
        ? [
            {
              conceptId: c.conceptId,
              level: l.level,
              motivo: l.invalidated.reason ?? "",
              sugerida: l.invalidated.suggested,
            },
          ]
        : [],
    ),
  );
}
