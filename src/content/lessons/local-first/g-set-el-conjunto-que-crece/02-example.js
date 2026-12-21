// G-Set: el estado es un conjunto y la mezcla es la union
function crear(iterable = []) {
  return { elementos: new Set(iterable) };
}

function anadir(g, elemento) {
  g.elementos.add(elemento);
  return g;
}

function leer(g) {
  return new Set(g.elementos);
}

function mezclar(a, b) {
  return { elementos: new Set([...a.elementos, ...b.elementos]) };
}
