// Podar es seguro solo cuando nadie que quede puede desconocerla
function podable(etiqueta, vectores) {
  const [replica, n] = etiqueta.split(":");
  return vectores.every((v) => (v[replica] ?? 0) >= Number(n));
}

const conocidos = [{ A: 9, B: 4 }, { A: 7, B: 4 }, { A: 9, B: 2 }];

podable("A:7", conocidos);   // true: las tres la han visto
podable("A:8", conocidos);   // false: una replica se ha quedado atras
podable("B:3", conocidos);   // false: la tercera solo va por B dos
