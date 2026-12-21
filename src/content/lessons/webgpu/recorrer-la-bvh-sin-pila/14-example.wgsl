fn trazarOrdenado(rayo: Rayo, tMin: f32, tMax: f32) -> Hit {
  var hit : Hit;
  hit.t  = tMax;
  hit.id = SIN_IMPACTO;

  let invD = invSegura(rayo.dir);
  var pila : array<u32, 32>;
  var cima = 0u;
  var i    = 0u;

  loop {
    let nodo = nodos[i];

    if (nodo.cuenta > 0u) {
      for (var k = 0u; k < nodo.cuenta; k = k + 1u) {
        let id = ordenPrims[nodo.indice + k];
        intersecarTriangulo(rayo, tris[id], tMin, id, &hit);
      }
    } else {
      var a = i + 1u;                             // hijo izquierdo
      var b = nodo.indice;                        // hijo derecho
      var ta = interseccionCaja(rayo.origen, invD, nodos[a].min, nodos[a].max, tMin, hit.t);
      var tb = interseccionCaja(rayo.origen, invD, nodos[b].min, nodos[b].max, tMin, hit.t);

      if (tb < ta) {                              // el mas cercano primero
        let tt = ta; ta = tb; tb = tt;
        let ii = a;  a = b;   b = ii;
      }

      if (ta < SIN_CORTE) {
        if (tb < SIN_CORTE) { pila[cima] = b; cima = cima + 1u; }
        i = a;
        continue;
      }
    }

    if (cima == 0u) { break; }
    cima = cima - 1u;
    i = pila[cima];
  }
  return hit;
}
