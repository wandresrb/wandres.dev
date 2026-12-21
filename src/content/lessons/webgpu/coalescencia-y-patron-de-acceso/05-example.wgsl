// AoS: un array de estructuras. 64 bytes por particula.
struct Particula {
  pos:   vec4f,   // 16 B
  vel:   vec4f,   // 16 B
  color: vec4f,   // 16 B
  attrs: vec4f,   // vida, tamano, semilla, masa
};
@group(0) @binding(0) var<storage, read_write> particulas: array<Particula>;
