// Igualdad estructural que se corta en O(1) cuando hay sharing.
function iguales(a: unknown, b: unknown): boolean {
  if (a === b) return true;               // misma referencia: subarbol identico
  if (typeof a !== "object" || !a || typeof b !== "object" || !b) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => iguales((a as Record<string, unknown>)[k],
                                  (b as Record<string, unknown>)[k]));
}
