// Devuelve 1 dentro, 0 fuera, con una transicion de un pixel
float mascara( float distancia ) {
  float w = max( fwidth( distancia ), 1e-5 );
  return 1.0 - smoothstep( -w, w, distancia );
}
