// TP1: los dos caminos de aplicacion llegan al MISMO ESTADO
function cumpleTP1(estado, o1, o2) {
  const camino1 = aplicar(aplicar(estado, o1), transformar(o2, o1));
  const camino2 = aplicar(aplicar(estado, o2), transformar(o1, o2));
  return camino1 === camino2;
}

// TP2: transformar o3 por los dos caminos produce la MISMA OPERACION
function cumpleTP2(o1, o2, o3) {
  const via1 = transformar(transformar(o3, o1), transformar(o2, o1));
  const via2 = transformar(transformar(o3, o2), transformar(o1, o2));
  return iguales(via1, via2); // igualdad sintactica, no igualdad de efecto
}
