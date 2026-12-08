import { expect, test } from "bun:test";
import { conceptosDominados, type ConceptoEstado } from "./conceptos-dominados";

const catalogo = [
  "heap-binario",
  "subir-y-bajar",
  "construir-heap",
  "cola-de-prioridad",
];
const level = (
  state: ConceptoEstado["levels"][number]["state"],
  formsPassed: number,
  formsRequired = 3,
  analyzed = true,
) => ({
  level: 1,
  state,
  analyzed,
  formsPassed,
  formsRequired,
  missingForms: ["pop"].slice(0, formsRequired - formsPassed),
});

test("without a state on an analysed concept there is no count", () => {
  expect(conceptosDominados([], catalogo)).toBeUndefined();
  expect(
    conceptosDominados(
      [
        {
          conceptId: "topic-array",
          levels: [level("practicando", 0, 0, false)],
        },
      ],
      catalogo,
    ),
  ).toBeUndefined();
});

test("counts mastered concepts over every analysed concept of the topics", () => {
  const view = conceptosDominados(
    [
      { conceptId: "heap-binario", levels: [level("dominado", 3)] },
      { conceptId: "subir-y-bajar", levels: [level("practicando", 2)] },
      { conceptId: "construir-heap", levels: [level("por_repasar", 2, 2)] },
      { conceptId: "pila", levels: [level("dominado", 2, 2)] },
    ],
    catalogo,
  );
  expect(view).toMatchObject({ dominados: 1, total: 4 });
  expect(view!.enCamino).toEqual([
    {
      conceptId: "subir-y-bajar",
      level: 1,
      formsPassed: 2,
      formsRequired: 3,
      missingForms: ["pop"],
      porRepasar: false,
    },
    {
      conceptId: "construir-heap",
      level: 1,
      formsPassed: 2,
      formsRequired: 2,
      missingForms: [],
      porRepasar: true,
    },
  ]);
});
