// Estructura: se decide al crear el pipeline.
override CALIDAD_SOMBRA : u32 = 1u;

// Variacion por objeto: se lee del material.
struct Material {
  colorBase  : vec4f,
  banderas   : u32,      // bit 0 mapa de normales, bit 1 emision, bit 2 ...
  rugosidad  : f32,
  metalico   : f32,
  _relleno   : f32,
};

fn tieneMapaNormal(m : Material) -> bool { return (m.banderas & 1u) != 0u; }
