// Delta: un estado pequeno que se mezcla igual que uno grande
function anadirConDelta(g, elemento) {
  const nuevo = !g.elementos.has(elemento);
  g.elementos.add(elemento);
  return nuevo ? { elementos: new Set([elemento]) } : null;
}

const local = crear(["a"]);
const delta = anadirConDelta(local, "b");
const remoto = crear(["a", "z"]);

const tras = mezclar(remoto, delta);         // solo viajo un elemento
iguales(tras, mezclar(remoto, local));       // mismo resultado que el estado entero
iguales(mezclar(tras, delta), tras);         // reenviarlo es inofensivo
