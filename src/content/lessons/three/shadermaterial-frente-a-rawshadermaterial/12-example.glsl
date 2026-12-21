// Todo esto compila en un ShaderMaterial normal de r184
uniform sampler2D uDatos;

uint hash( uint x ) {
  x ^= x >> 16u;
  x *= 0x7feb352du;
  x ^= x >> 15u;
  return x;
}

void main() {
  ivec2 tamano = textureSize( uDatos, 0 );
  vec4 crudo = texelFetch( uDatos, ivec2( gl_FragCoord.xy ) % tamano, 0 );
  float r = float( hash( uint( gl_FragCoord.x ) ) ) / 4294967296.0;
  gl_FragColor = vec4( crudo.rgb * r, 1.0 );
}
