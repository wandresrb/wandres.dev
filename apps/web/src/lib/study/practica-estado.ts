import type { Tema } from "./tema-model";

export type Practica = Tema["practicaControlada"][number];

export function conEstado(
  practicas: readonly Practica[],
  completados: readonly string[],
): (Practica & { completado: boolean })[] {
  const hechos = new Set(completados);
  return practicas.map((p) => ({
    ...p,
    completado: p.exerciseId !== undefined && hechos.has(p.exerciseId),
  }));
}

export type EstadoEnLaApp = "pendiente" | "con-fallo" | "logrado";

export function estadoEnLaApp(
  exerciseId: string,
  resultados: readonly { exerciseId: string; passed: boolean }[],
): EstadoEnLaApp {
  const r = resultados.find((x) => x.exerciseId === exerciseId);
  return !r ? "pendiente" : r.passed ? "logrado" : "con-fallo";
}
