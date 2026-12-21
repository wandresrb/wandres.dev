// R es la parte alta, G la baja
float leerAltura16( sampler2D mapa, vec2 uv ) {
  vec2 c = texture2D( mapa, uv ).rg;
  return c.r + c.g / 255.0;
}
