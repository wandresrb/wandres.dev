// 36 bytes: cruza líneas de caché de forma irregular.
struct Mala { pos : vec3<f32>, vel : vec3<f32>, vida : f32 };
// offsets: pos 0, vel 16, vida 28 -> SizeOf 32... afortunadamente cuadra.

// 44 bytes, este sí es malo.
struct PeorAun {
  pos : vec3<f32>, vel : vec3<f32>, color : vec3<f32>,   // 0, 16, 32
};                                                        // SizeOf 48

// 32 bytes exactos, emparejando cada vec3 con un escalar.
struct Buena {
  pos  : vec3<f32>, vida  : f32,   // 0, 12
  vel  : vec3<f32>, masa  : f32,   // 16, 28
};                                  // SizeOf 32
