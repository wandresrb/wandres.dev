export const awards = [
  {
    id: "first-proof",
    name: "Primera señal",
    family: "Aprendizaje",
    rule: "Aprueba tu primera comprobación de comprensión.",
  },
  {
    id: "course-complete",
    name: "Curso completado",
    family: "Aprendizaje",
    rule: "Completa todos los requisitos obligatorios de una edición del curso.",
  },
  {
    id: "route-complete",
    name: "Ruta recorrida",
    family: "Aprendizaje",
    rule: "Completa todos los cursos obligatorios de una edición de la ruta.",
  },
  {
    id: "first-exercise",
    name: "Primera construcción",
    family: "Práctica",
    rule: "Consigue tu primer ejercicio aprobado con verificación del servidor.",
  },
  {
    id: "practice-10",
    name: "Diez soluciones",
    family: "Práctica",
    rule: "Verifica diez ejercicios distintos, aunque repitas los intentos.",
  },
  {
    id: "bridge",
    name: "Del modelo al código",
    family: "Práctica",
    rule: "Aprueba una comprobación y verifica un ejercicio de la misma lección.",
  },
  {
    id: "streak-3",
    name: "Enciende el hábito",
    family: "Constancia",
    rule: "Registra actividad válida en tres días consecutivos.",
  },
  {
    id: "streak-7",
    name: "Una semana en marcha",
    family: "Constancia",
    rule: "Registra actividad válida en siete días consecutivos.",
  },
  {
    id: "streak-30",
    name: "Treinta días construyendo",
    family: "Constancia",
    rule: "Registra actividad válida en treinta días consecutivos.",
  },
  {
    id: "weeks-4",
    name: "Ritmo sostenible",
    family: "Constancia",
    rule: "Estudia al menos tres días por semana durante cuatro semanas consecutivas.",
  },
  {
    id: "review-10",
    name: "Vuelve a la idea",
    family: "Repaso",
    rule: "Repasa diez ítems distintos cuando estén pendientes en tu cola.",
  },
  {
    id: "return",
    name: "Retoma el hilo",
    family: "Repaso",
    rule: "Completa actividad válida después de siete días completos sin actividad.",
  },
].map((award) => ({ ...award, src: `/achievements/${award.id}.svg` }));
