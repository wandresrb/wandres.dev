import { getOwner } from "solid-js";

// Sonda casera: cuenta los hijos directos del owner actual.
function contarHijos() {
  const o = getOwner() as { owned?: unknown[] } | null;
  console.log("computaciones bajo este owner:", o?.owned?.length ?? 0);
}
