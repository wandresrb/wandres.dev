export interface ConceptoEstado {
  conceptId: string;
  levels: {
    level: number;
    state: "visto" | "practicando" | "dominado" | "por_repasar";
    analyzed: boolean;
    formsPassed: number;
    formsRequired: number;
    missingForms: string[];
  }[];
}

export interface EnCamino {
  conceptId: string;
  level: number;
  formsPassed: number;
  formsRequired: number;
  missingForms: string[];
  porRepasar: boolean;
}

export interface ConceptosDominados {
  dominados: number;
  total: number;
  enCamino: EnCamino[];
}

export function conceptosDominados(
  estados: readonly ConceptoEstado[],
  catalogo: readonly string[],
): ConceptosDominados | undefined {
  const analizados = estados.flatMap((c) => {
    const level = c.levels.find((l) => l.level === 1 && l.analyzed);
    return level && catalogo.includes(c.conceptId)
      ? [{ conceptId: c.conceptId, ...level }]
      : [];
  });
  if (!analizados.length) return undefined;
  return {
    dominados: analizados.filter((l) => l.state === "dominado").length,
    total: catalogo.length,
    enCamino: analizados
      .filter((l) => l.state !== "dominado")
      .map((l) => ({
        conceptId: l.conceptId,
        level: l.level,
        formsPassed: l.formsPassed,
        formsRequired: l.formsRequired,
        missingForms: l.missingForms,
        porRepasar: l.state === "por_repasar",
      })),
  };
}
