// Malo en std140: 48 bytes, 12 de relleno
layout( std140 ) uniform Malo {
  vec3 posicion;
  vec3 color;
  vec3 direccion;
};

// Bueno: 48 bytes, 0 de relleno, y un escalar extra gratis en cada hueco
layout( std140 ) uniform Bueno {
  vec4 posicionYRadio;      // xyz posicion, w radio
  vec4 colorEIntensidad;    // rgb color, a intensidad
  vec4 direccionYAngulo;    // xyz direccion, w angulo
};
