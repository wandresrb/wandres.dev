// Forma aproximada de un Owner en Solid, simplificada.
type Owner = {
  owned: Computation[] | null;             // hijos que moriran con el
  cleanups: (() => void)[] | null;         // los onCleanup registrados
  owner: Owner | null;                     // padre en el arbol de ownership
  context: Record<symbol, unknown> | null; // contexto heredado
};
