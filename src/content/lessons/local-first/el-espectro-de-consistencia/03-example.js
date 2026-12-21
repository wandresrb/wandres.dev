// La causalidad se transporta con el mensaje: no hay nada que preguntar.
function puedeEntregarse(mensaje, yaVisto) {
  // Solo se entrega cuando ya hemos visto todo aquello de lo que depende.
  return mensaje.dependencias.every((d) => yaVisto.has(d));
}

function recibir(mensaje) {
  if (!puedeEntregarse(mensaje, yaVisto)) {
    enEspera.push(mensaje); // se retiene hasta que lleguen sus precedentes
    return;
  }
  aplicar(mensaje);
  yaVisto.add(mensaje.id);
  reintentarLosQueEsperaban(); // alguno puede haberse desbloqueado ahora
}
