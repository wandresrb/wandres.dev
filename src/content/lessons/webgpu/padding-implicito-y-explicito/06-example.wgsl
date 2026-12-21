struct Pesos {
  valores : array<f32, 64>,   // en uniform: 64 × 16 = 1024 bytes
};
@group(0) @binding(0) var<uniform> pesos : Pesos;
