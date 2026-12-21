// Celdas repetidas, con coordenada local y con indice de celda
vec2 escalado = vUv * 8.0;
vec2 celda = floor( escalado );      // que celda soy
vec2 local = fract( escalado );      // donde estoy dentro de ella
