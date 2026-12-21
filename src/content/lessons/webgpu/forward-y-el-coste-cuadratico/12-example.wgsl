struct SalidaVS {
  @invariant @builtin(position) posicion: vec4f,
  @location(0) normalMundo: vec3f,
  @location(1) posMundo:    vec3f,
};
