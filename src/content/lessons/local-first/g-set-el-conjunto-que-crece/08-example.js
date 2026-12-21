// El orden del semirreticulo: a precede a b si todo lo de a esta en b
function precede(a, b) {
  for (const e of a.elementos) if (!b.elementos.has(e)) return false;
  return true;
}

function relacion(a, b) {
  const ab = precede(a, b);
  const ba = precede(b, a);
  if (ab && ba) return "iguales";
  if (ab) return "b domina: no hay nada que enviar desde a";
  if (ba) return "a domina: enviar a sin esperar respuesta";
  return "concurrentes: cada una tiene algo que la otra no";
}
