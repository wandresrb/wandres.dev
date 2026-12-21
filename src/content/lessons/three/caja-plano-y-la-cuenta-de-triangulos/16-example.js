function contarTriangulos( geometria ) {
  const entradas = geometria.index
    ? geometria.index.count
    : geometria.attributes.position.count;
  return entradas / 3;
}

function contarVertices( geometria ) {
  return geometria.attributes.position.count;
}
