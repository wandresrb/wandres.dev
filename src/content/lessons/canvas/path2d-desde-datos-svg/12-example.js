function escalarRuta(ruta, factor) {
  const salida = new Path2D();
  salida.addPath(ruta, new DOMMatrix().scale(factor));
  return salida;
}
