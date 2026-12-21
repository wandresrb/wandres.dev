struct Particula {
  pos:  vec3f,   // offset  0, ocupa 12
  vida: f32,     // offset 12, rellena el hueco de alineacion
  vel:  vec3f,   // offset 16, ocupa 12
  masa: f32,     // offset 28
};                // tamano 32, alineacion 16
