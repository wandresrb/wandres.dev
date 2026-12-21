function cajaContiene(o, x, y, margen = 0) {
  return x >= o.x + o.caja.x - margen &&
         x <= o.x + o.caja.x + o.caja.ancho + margen &&
         y >= o.y + o.caja.y - margen &&
         y <= o.y + o.caja.y + o.caja.alto + margen;
}
