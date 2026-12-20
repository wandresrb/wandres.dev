export const simulationModels = ["ownership", "modal"] as const;
export type SimulationModel = (typeof simulationModels)[number];
export const ownershipOperations = [
  "borrow",
  "end-borrow",
  "move",
  "drop",
] as const;
export const modalOperations = ["word", "insert", "text", "escape"] as const;
export const simulationOperations = {
  ownership: ownershipOperations,
  modal: modalOperations,
};
export function replayOwnership(operations: readonly string[]) {
  let owner: "s" | "t" | null = "s";
  let borrowed = false;
  let moved = false;
  let error: string | undefined;
  for (const op of operations) {
    if (op === "borrow" && owner === "s" && !borrowed) borrowed = true;
    else if (op === "end-borrow" && borrowed) borrowed = false;
    else if (op === "move" && owner === "s" && !borrowed) {
      owner = "t";
      moved = true;
    } else if (op === "drop" && owner === "t" && !borrowed) owner = null;
    else {
      error =
        "La operación no es válida: termina el préstamo antes de mover y libera mediante el dueño actual.";
      break;
    }
  }
  return {
    owner,
    borrowed,
    moved,
    alive: owner !== null,
    complete: !error && operations.length === 4 && moved && owner === null,
    error,
  };
}
export function replayModal(operations: readonly string[]) {
  let buffer = "uno dos";
  let cursor = 0;
  let mode: "Normal" | "Insertar" = "Normal";
  let typed = false;
  let error: string | undefined;
  for (const op of operations) {
    if (op === "word" && mode === "Normal" && cursor === 0) cursor = 4;
    else if (op === "insert" && mode === "Normal" && cursor === 4)
      mode = "Insertar";
    else if (op === "text" && mode === "Insertar" && !typed) {
      buffer = buffer.slice(0, cursor) + "X" + buffer.slice(cursor);
      cursor++;
      typed = true;
    } else if (op === "escape" && mode === "Insertar" && typed) {
      mode = "Normal";
      cursor--;
    } else {
      error =
        "Esa acción no resuelve este escenario: usa w en Normal, entra con i, escribe X y vuelve con Esc.";
      break;
    }
  }
  return {
    buffer,
    cursor,
    mode,
    complete:
      !error &&
      operations.length === 4 &&
      mode === "Normal" &&
      buffer === "uno Xdos" &&
      cursor === 4,
    error,
  };
}
export function replaySimulation(
  model: SimulationModel,
  operations: readonly string[],
) {
  return model === "ownership"
    ? replayOwnership(operations)
    : replayModal(operations);
}
