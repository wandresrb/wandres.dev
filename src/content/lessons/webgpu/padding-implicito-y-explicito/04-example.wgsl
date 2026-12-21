struct Bloque {
  @size(16) v : vec3<f32>,   // ocupa 16 aunque vec3 mida 12
  f : f32,                    // offset 16, no 12
};                            // SizeOf = 32
