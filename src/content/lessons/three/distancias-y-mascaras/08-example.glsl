float sdCajaRedondeada( vec2 p, vec2 b, float r ) {
  return sdCaja( p, b - r ) - r;
}
