fn trazar(rayo: Rayo, tMin: f32, tMax: f32) -> Hit {
  var hit : Hit;
  hit.t  = tMax;
  hit.id = SIN_IMPACTO;

  let invD  = invSegura(rayo.dir);
  let total = arrayLength(&nodos);

  var i = 0u;
  loop {
    if (i >= total) { break; }                    // la raiz escapa a 'total'

    let nodo = nodos[i];
    // hit.t como tMax: cualquier caja que empiece mas lejos ya no interesa.
    let t = interseccionCaja(rayo.origen, invD, nodo.min, nodo.max, tMin, hit.t);

    if (t >= hit.t) {
      i = nodo.salto;                             // fallo: se salta el subarbol entero
      continue;
    }

    if (nodo.datos == 0u) {
      i = i + 1u;                                 // interno: hijo izquierdo, implicito
      continue;
    }

    let primero = nodo.datos >> 8u;
    let cuenta  = nodo.datos & 0xffu;
    for (var k = 0u; k < cuenta; k = k + 1u) {
      let id = ordenPrims[primero + k];
      intersecarTriangulo(rayo, tris[id], tMin, id, &hit);   // actualiza hit.t si acierta
    }
    i = nodo.salto;
  }
  return hit;
}
