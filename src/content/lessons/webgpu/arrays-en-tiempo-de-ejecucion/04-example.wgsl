struct Sistema {
  gravedad  : vec3<f32>,
  dt        : f32,
  particulas: array<Particula>,   // último miembro, sin tamaño
};
@group(0) @binding(0) var<storage, read_write> sistema : Sistema;
