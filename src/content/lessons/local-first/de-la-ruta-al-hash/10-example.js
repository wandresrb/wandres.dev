// Un nodo interno se nombra por los nombres de sus hijos: la raiz cubre todo
async function raizDe(bloques) {
  let nivel = await Promise.all(bloques.map(hash));
  while (nivel.length > 1) {
    const siguiente = [];
    for (let i = 0; i < nivel.length; i += 2) {
      siguiente.push(await hash(nivel[i] + (nivel[i + 1] ?? nivel[i])));
    }
    nivel = siguiente;
  }
  return nivel[0];  // un solo nombre que resume la coleccion entera
}
